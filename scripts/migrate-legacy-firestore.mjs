import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function readOption(name) {
  const prefix = `${name}=`;
  const inline = process.argv.find((argument) => argument.startsWith(prefix));
  if (inline) return inline.slice(prefix.length);

  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const supportedOptions = new Set(['--apply', '--project', '--uid']);
  for (const argument of process.argv.slice(2)) {
    if (argument.startsWith('--') && ![...supportedOptions].some(
      (option) => argument === option || argument.startsWith(`${option}=`)
    )) {
      throw new Error(`Unknown option: ${argument}`);
    }
  }

  const projectId = readOption('--project') ?? process.env.FIREBASE_PROJECT_ID;
  const ownerUid = readOption('--uid');
  if (!projectId || projectId.startsWith('--') || !ownerUid || ownerUid.startsWith('--')) {
    throw new Error('Provide --project and --uid (or set FIREBASE_PROJECT_ID for the project).');
  }
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error('Set GOOGLE_APPLICATION_CREDENTIALS to a local Firebase service-account JSON file.');
  }

  const applyChanges = process.argv.includes('--apply');
  initializeApp({ credential: applicationDefault(), projectId });
  const firestore = getFirestore();
  const collections = ['tasks', 'deletedTasks'];
  const pendingUpdates = [];
  const counts = Object.fromEntries(
    collections.map((name) => [name, { legacy: 0, alreadyOwned: 0, ownedByOther: 0 }])
  );

  for (const collectionName of collections) {
    const snapshot = await firestore.collection(collectionName).get();
    for (const document of snapshot.docs) {
      const existingOwner = document.get('ownerUid');
      if (typeof existingOwner === 'string' && existingOwner.length > 0) {
        if (existingOwner === ownerUid) counts[collectionName].alreadyOwned += 1;
        else counts[collectionName].ownedByOther += 1;
        continue;
      }

      counts[collectionName].legacy += 1;
      pendingUpdates.push(document.ref);
    }
  }

  console.log(`${applyChanges ? 'Applying' : 'Dry run'} for Firebase project ${projectId}.`);
  for (const [collectionName, collectionCounts] of Object.entries(counts)) {
    console.log(
      `${collectionName}: ${collectionCounts.legacy} legacy, `
      + `${collectionCounts.alreadyOwned} already assigned to this UID, `
      + `${collectionCounts.ownedByOther} assigned to another UID.`
    );
  }

  if (!applyChanges) {
    console.log('No documents changed. Add --apply to assign legacy documents to the supplied UID.');
    return;
  }

  for (let offset = 0; offset < pendingUpdates.length; offset += 450) {
    const batch = firestore.batch();
    for (const reference of pendingUpdates.slice(offset, offset + 450)) {
      batch.update(reference, { ownerUid });
    }
    await batch.commit();
  }
  console.log(`Assigned ${pendingUpdates.length} legacy documents to the supplied UID.`);
}

main().catch((error) => {
  console.error('Legacy Firestore migration failed:', error);
  process.exitCode = 1;
});
