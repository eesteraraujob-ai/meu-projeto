# Task Manager

Gerenciador de tarefas pessoal para acompanhar atividades do dia a dia. Cada tarefa tem título, descrição, data/hora de início, data de conclusão, prioridade e status (pendente, em andamento, concluída), com filtros para focar no que importa. Uma tela de perfil mostra o resumo das tarefas e permite trocar tema (claro/escuro) e idioma (Português/English).

Gerenciador de tarefas para iOS e Android. As tarefas são armazenadas no Firebase Cloud Firestore e associadas à conta autenticada; as preferências de tema e idioma são armazenadas localmente em SQLite.

## Stack

| Camada | Escolha |
|---|---|
| Linguagem | TypeScript (strict) |
| Runtime | React Native 0.86.3 via Expo SDK 57 |
| Navegação | Expo Router 57.0.24 (file-based, typed routes) |
| Tarefas | Firebase Cloud Firestore |
| Autenticação | Firebase Authentication (e-mail e senha) |
| Preferências | expo-sqlite (API síncrona) |
| Plataformas | iOS e Android |

O projeto é guiado pelo Spec Kit — especificação, plano e tarefas vivem em [specs/](specs/) e as regras de projeto em [.specify/memory/constitution.md](.specify/memory/constitution.md).

## Ambiente de desenvolvimento no Mac

O Mac é o computador de desenvolvimento; o aplicativo continua tendo como alvo iOS e Android. Para trabalhar no projeto, instale Node.js (versão LTS) e use o npm incluído com ele. Para abrir o simulador iOS, instale o Xcode pela App Store e abra-o ao menos uma vez para concluir a configuração. Também é possível executar o app em um iPhone com Expo Go sem usar o simulador.

Os fluxos auxiliares do Spec Kit usam PowerShell. No macOS, instale PowerShell 7 (`pwsh`) seguindo as instruções oficiais para macOS em [Microsoft Learn](https://learn.microsoft.com/powershell/scripting/install/installing-powershell-on-macos). Os scripts continuam compatíveis com o fluxo existente no Windows.

## Como rodar

Pré-requisitos: Node.js, um projeto Firebase com Cloud Firestore e Authentication habilitados e o app Expo Go (ou um emulador/simulador).

```bash
npm ci
cp .env.example .env
# Preencha .env com a configuração do seu app Firebase.
npm start        # abre o Expo Dev Server (QR code para o Expo Go)
```

O arquivo `.env` é local e ignorado pelo Git. Configure nele os valores `EXPO_PUBLIC_FIREBASE_*` do app Web registrado no seu projeto Firebase. No Firebase Console, habilite o provedor **E-mail/senha** em Authentication.

Publique as regras restritivas deste repositório no projeto correto antes de usar os dados:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project SEU_PROJECT_ID
```

O Firebase CLI solicitará instalação via `npx` se ainda não estiver disponível. Crie uma conta no app; o UID aparece no perfil. O app só lê e altera tarefas cujo `ownerUid` corresponde a esse UID.

### Migrar tarefas antigas sem proprietário

Tarefas existentes, incluindo as da lixeira, não são apagadas. Como foram criadas sem conta, o app não as atribui automaticamente. Para transferi-las à conta desejada:

1. Gere uma chave de conta de serviço com permissão administrativa para o projeto Firebase e salve o JSON fora do repositório.
2. Configure `GOOGLE_APPLICATION_CREDENTIALS` com o caminho local do JSON. Nunca coloque essa chave no `.env` do app, no Git ou em um dispositivo.
3. No perfil do app, copie o UID da conta. Execute primeiro uma simulação, que não grava nada:

   ```bash
   GOOGLE_APPLICATION_CREDENTIALS="/caminho/local/conta-servico.json" \
     node scripts/migrate-legacy-firestore.mjs --project SEU_PROJECT_ID --uid UID_DA_CONTA
   ```

4. Confira os totais da simulação. Para efetivar a atribuição, repita o comando acrescentando `--apply`.

O script só acrescenta `ownerUid` aos documentos ainda sem proprietário em `tasks` e `deletedTasks`; documentos atribuídos a outro UID são ignorados. Não execute `--apply` sem conferir o projeto, UID e totais. Revogue/exclua a chave administrativa local quando não precisar mais dela.

Nunca use credenciais administrativas no app. A proteção dos dados vem das regras Firestore e da autenticação.

Para abrir o simulador iOS no Mac ou iniciar o emulador Android:

```bash
npm run android
npm run ios
```

Os comandos de desenvolvimento do Spec Kit devem ser executados com `pwsh -File`, por exemplo:

```bash
pwsh -File .specify/scripts/powershell/check-prerequisites.ps1 -Json
```

Não há suíte de testes automatizados — a validação é manual, por decisão registrada na constituição do projeto. O roteiro de verificação está em [quickstart.md](specs/001-task-manager/quickstart.md).

## Estrutura

```text
app/                    telas (Expo Router)
├── _layout.tsx         Stack raiz, rotas protegidas, providers e StatusBar
├── index.tsx           lista, formulário de criação e filtros
├── profile.tsx         resumo de tarefas, tema, idioma e sobre o app
├── sign-in.tsx         login, cadastro e redefinição de senha
└── task/[id].tsx       edição de uma tarefa
constants/              enums de prioridade e status (sem rótulos — ver lib/i18n.ts)
contexts/
├── AuthContext.tsx     sessão do Firebase Authentication
├── ThemeContext.tsx    ThemeProvider/useTheme (tema claro/escuro)
└── LanguageContext.tsx LanguageProvider/useLanguage (pt/en)
db/
├── index.ts            abertura do SQLite e criação do schema de preferências
├── tasks.ts            repositório Firestore de tarefas e lixeira
└── settings.ts         preferências locais de tema e idioma
lib/
├── firebase.ts         inicialização do Firebase e Cloud Firestore
├── auth.ts             cadastro, login, redefinição e logout
├── date.ts             normalização e formatação de datas/horas
├── theme.ts            paletas de cores claro/escuro
└── i18n.ts             dicionário de textos pt/en
types/task.ts           tipos Task, TaskInput, TaskStatus, TaskPriority
specs/001-task-manager/ spec, plano, modelo de dados, contrato e tarefas
```

A UI é dividida em `TaskForm`, `TaskList`, `TaskCard` e `FilterBar` dentro de `components/`.

## Modelo de dados

As tarefas são documentos da coleção `tasks` no Cloud Firestore. O identificador do documento é o `id` da tarefa. Documentos em `deletedTasks` guardam temporariamente itens removidos da lista principal para permitir restauração.

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | string | sim | ID do documento Firestore |
| `ownerUid` | string | sim | UID da conta Firebase proprietária |
| `title` | string | sim | não pode ser vazio |
| `description` | string | não | |
| `startDate` | string ou null | não | data ISO (`YYYY-MM-DD`) |
| `startTime` | string ou null | não | hora (`HH:MM`, 24h) |
| `dueDate` | string ou null | não | data ISO (`YYYY-MM-DD`) |
| `priority` | string | sim | `low` \| `medium` \| `high` |
| `status` | string | sim | `pending` \| `in_progress` \| `completed` |
| `createdAt` | string | sim | timestamp ISO |
| `updatedAt` | string | sim | timestamp ISO |

Documentos em `deletedTasks` mantêm os campos da tarefa e incluem `deletedAt` (timestamp ISO). As regras em [firestore.rules](firestore.rules) exigem autenticação e só permitem operações em documentos associados ao UID autenticado.

A listagem carrega as tarefas do Firestore e ordena por status (pendente → em andamento → concluída), depois por data de conclusão mais próxima e por última modificação.

O SQLite local é usado apenas para a tabela `app_settings` (chave/valor) com as preferências de tema e idioma — ver [db/settings.ts](db/settings.ts).

Contrato de persistência em [contracts/task-db.md](specs/001-task-manager/contracts/task-db.md); modelo e regras de validação em [data-model.md](specs/001-task-manager/data-model.md).

## API do repositório

Todas as funções ficam em [db/tasks.ts](db/tasks.ts):

```ts
getAllTasks(): Promise<Task[]>
getTaskById(id: string): Promise<Task | null>
createTask(input: TaskInput): Promise<Task>
updateTask(id: string, patches: Partial<TaskInput>): Promise<Task | null>
deleteTask(id: string): Promise<void>
getDeletedTasks(): Promise<DeletedTask[]>
restoreTask(id: string): Promise<void>
```

As operações de tarefas são assíncronas porque usam o SDK do Cloud Firestore. As preferências continuam em operações síncronas de SQLite.

## Princípios do projeto

A [constituição](.specify/memory/constitution.md) é a referência para qualquer mudança:

1. **Pequeno e simples** — uma finalidade clara, sem abstração especulativa.
2. **Legibilidade acima de esperteza** — nomes que descrevem intenção, fluxo direto.
3. **Validação mínima, sem exigência de testes automatizados** — verificação manual e revisão de código.
4. **Mudanças diretas, defensivas e óbvias** — guard clauses; falhar de forma clara, nunca em silêncio.
5. **Simplicidade na entrega** — nova dependência só quando o caminho atual for insuficiente.

## Estado atual

O app oferece cadastro e login por e-mail, redefinição de senha, sair da conta e tarefas isoladas por UID no Firestore. O app é focado em iOS e Android — o suporte a Web foi tentado e removido. O levantamento completo e as etapas operacionais pendentes estão em [TODO.md](TODO.md).
