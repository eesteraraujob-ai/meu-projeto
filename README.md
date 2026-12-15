# Task Manager

Gerenciador de tarefas pessoal para acompanhar atividades do dia a dia. Cada tarefa tem título, descrição, data/hora de início, data de conclusão, prioridade e status (pendente, em andamento, concluída), com filtros para focar no que importa. Uma tela de perfil mostra o resumo das tarefas e permite trocar tema (claro/escuro) e idioma (Português/English).

Gerenciador de tarefas para iOS e Android. As tarefas são armazenadas no Firebase Cloud Firestore e compartilhadas entre os usuários do app; as preferências de tema e idioma são armazenadas localmente em SQLite.

## Stack

| Camada | Escolha |
|---|---|
| Linguagem | TypeScript (strict) |
| Runtime | React Native 0.86.3 via Expo SDK 57 |
| Navegação | Expo Router 57.0.24 (file-based, typed routes) |
| Tarefas | Firebase Cloud Firestore |
| Preferências | expo-sqlite (API síncrona) |
| Plataformas | iOS e Android |

O projeto é guiado pelo Spec Kit — especificação, plano e tarefas vivem em [specs/](specs/) e as regras de projeto em [.specify/memory/constitution.md](.specify/memory/constitution.md).

## Ambiente de desenvolvimento no Mac

O Mac é o computador de desenvolvimento; o aplicativo continua tendo como alvo iOS e Android. Para trabalhar no projeto, instale Node.js (versão LTS) e use o npm incluído com ele. Para abrir o simulador iOS, instale o Xcode pela App Store e abra-o ao menos uma vez para concluir a configuração. Também é possível executar o app em um iPhone com Expo Go sem usar o simulador.

Os fluxos auxiliares do Spec Kit usam PowerShell. No macOS, instale PowerShell 7 (`pwsh`) seguindo as instruções oficiais para macOS em [Microsoft Learn](https://learn.microsoft.com/powershell/scripting/install/installing-powershell-on-macos). Os scripts continuam compatíveis com o fluxo existente no Windows.

## Como rodar

Pré-requisitos: Node.js, um projeto Firebase com Cloud Firestore habilitado e o app Expo Go (ou um emulador/simulador).

```bash
npm ci
cp .env.example .env
# Preencha .env com a configuração do seu app Firebase.
npm start        # abre o Expo Dev Server (QR code para o Expo Go)
```

O arquivo `.env` é local e ignorado pelo Git. Configure nele os valores `EXPO_PUBLIC_FIREBASE_*` do app Web registrado no seu projeto Firebase.

O app não exige login. As tarefas são compartilhadas por todos e as regras permitem leitura e alteração sem autenticação. **Não armazene dados pessoais ou sensíveis nesse projeto**: qualquer pessoa com a configuração pública do app pode ler, criar, alterar e excluir as tarefas. Publique as regras do repositório no projeto Firebase correto:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project SEU_PROJECT_ID
```

O Firebase CLI solicitará instalação via `npx` se ainda não estiver disponível. As regras permitem acesso público e as configurações `EXPO_PUBLIC_FIREBASE_*` não são segredos; nunca inclua credenciais administrativas no aplicativo.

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
├── _layout.tsx         Stack raiz, providers de tema/idioma e StatusBar
├── index.tsx           lista, formulário de criação e filtros
├── profile.tsx         resumo de tarefas, tema, idioma e sobre o app
└── task/[id].tsx       edição de uma tarefa
constants/              enums de prioridade e status (sem rótulos — ver lib/i18n.ts)
contexts/
├── ThemeContext.tsx    ThemeProvider/useTheme (tema claro/escuro)
└── LanguageContext.tsx LanguageProvider/useLanguage (pt/en)
db/
├── index.ts            abertura do SQLite e criação do schema de preferências
├── tasks.ts            repositório Firestore de tarefas e lixeira
└── settings.ts         preferências locais de tema e idioma
lib/
├── firebase.ts         inicialização do Firebase e Cloud Firestore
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
| `title` | string | sim | não pode ser vazio |
| `description` | string | não | |
| `startDate` | string ou null | não | data ISO (`YYYY-MM-DD`) |
| `startTime` | string ou null | não | hora (`HH:MM`, 24h) |
| `dueDate` | string ou null | não | data ISO (`YYYY-MM-DD`) |
| `priority` | string | sim | `low` \| `medium` \| `high` |
| `status` | string | sim | `pending` \| `in_progress` \| `completed` |
| `createdAt` | string | sim | timestamp ISO |
| `updatedAt` | string | sim | timestamp ISO |

Documentos em `deletedTasks` mantêm os campos da tarefa e incluem `deletedAt` (timestamp ISO). As regras em [firestore.rules](firestore.rules) permitem acesso compartilhado sem autenticação.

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

O app não possui login; as tarefas são compartilhadas por quem usa o mesmo projeto Firebase. O app é focado em iOS e Android — o suporte a Web foi tentado e removido. O levantamento completo e as etapas operacionais pendentes estão em [TODO.md](TODO.md).
