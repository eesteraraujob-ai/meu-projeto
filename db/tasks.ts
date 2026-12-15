import {
  addDoc,
  writeBatch,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, firestore } from '../lib/firebase';
import { DeletedTask, Task, TaskInput, TaskPriority, TaskStatus } from '../types/task';

const tasksCollection = collection(firestore, 'tasks');
const deletedTasksCollection = collection(firestore, 'deletedTasks');

const STATUS_ORDER: Record<TaskStatus, number> = {
  pending: 0,
  in_progress: 1,
  completed: 2,
};

function currentOwnerUid(): string {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication is required to access tasks.');
  return user.uid;
}

function mapDoc(id: string, data: any): Task {
  return {
    id,
    ownerUid: data.ownerUid,
    title: data.title,
    description: data.description ?? '',
    startDate: data.startDate ?? null,
    startTime: data.startTime ?? null,
    dueDate: data.dueDate ?? null,
    priority: data.priority as TaskPriority,
    status: data.status as TaskStatus,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const statusDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (statusDiff !== 0) return statusDiff;

    if (!a.dueDate && b.dueDate) return 1;
    if (a.dueDate && !b.dueDate) return -1;
    if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
      return a.dueDate < b.dueDate ? -1 : 1;
    }

    return a.updatedAt < b.updatedAt ? 1 : -1;
  });
}

export async function getAllTasks(): Promise<Task[]> {
  const snapshot = await getDocs(
    query(tasksCollection, where('ownerUid', '==', currentOwnerUid()))
  );
  const tasks = snapshot.docs.map((docSnap) => mapDoc(docSnap.id, docSnap.data()));
  return sortTasks(tasks);
}

export async function getTaskById(id: string): Promise<Task | null> {
  currentOwnerUid();
  const snapshot = await getDoc(doc(tasksCollection, id));
  return snapshot.exists() ? mapDoc(snapshot.id, snapshot.data()) : null;
}

export async function createTask(input: TaskInput): Promise<Task> {
  const ownerUid = currentOwnerUid();
  const now = new Date().toISOString();
  const data = {
    ownerUid,
    title: input.title,
    description: input.description ?? '',
    startDate: input.startDate ?? null,
    startTime: input.startTime ?? null,
    dueDate: input.dueDate ?? null,
    priority: input.priority,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(tasksCollection, data);

  return { id: docRef.id, ...data };
}

export async function updateTask(
  id: string,
  patches: Partial<TaskInput> & { status?: TaskStatus; priority?: TaskPriority }
): Promise<Task | null> {
  currentOwnerUid();
  const current = await getTaskById(id);
  if (!current) return null;

  const next: Task = {
    ...current,
    ...patches,
    updatedAt: new Date().toISOString(),
  };

  const { id: _id, ...data } = next;
  await setDoc(doc(tasksCollection, id), data);

  return next;
}

export async function deleteTask(id: string): Promise<void> {
  currentOwnerUid();
  const task = await getTaskById(id);
  if (!task) return;

  const { id: _id, ...data } = task;
  const batch = writeBatch(firestore);
  batch.set(doc(deletedTasksCollection, id), { ...data, deletedAt: new Date().toISOString() });
  batch.delete(doc(tasksCollection, id));
  await batch.commit();
}

export async function getDeletedTasks(): Promise<DeletedTask[]> {
  const snapshot = await getDocs(
    query(deletedTasksCollection, where('ownerUid', '==', currentOwnerUid()))
  );
  const tasks = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return { ...mapDoc(docSnap.id, data), deletedAt: data.deletedAt } as DeletedTask;
  });
  return tasks.sort((a, b) => (a.deletedAt < b.deletedAt ? 1 : -1));
}

export async function restoreTask(id: string): Promise<void> {
  currentOwnerUid();
  const snapshot = await getDoc(doc(deletedTasksCollection, id));
  if (!snapshot.exists()) return;

  const { deletedAt, ...data } = snapshot.data();
  const batch = writeBatch(firestore);
  batch.set(doc(tasksCollection, id), data);
  batch.delete(doc(deletedTasksCollection, id));
  await batch.commit();
}
