# TODO — Próximos passos

O app usa Firebase Cloud Firestore para tarefas e lixeira e SQLite local para preferências de tema e idioma. Não há login: os dados são compartilhados e as regras Firestore permitem acesso não autenticado.

## Pendências operacionais

### 1. Publicar as regras de acesso público

- Confirmar o projeto Firebase correto.
- Publicar `firestore.rules` com Firebase CLI.
- Entender que qualquer pessoa com acesso à configuração do app pode ler, criar, alterar e excluir todas as tarefas desse projeto.
- Não armazenar informações pessoais ou sensíveis nesse banco.

As regras não foram publicadas nesta etapa; até isso ocorrer, o comportamento do app depende das regras atualmente ativas no Firebase Console.

### 2. Validar o fluxo no Expo Go

Após autorização, verificar abertura direta sem tela de login, CRUD, lixeira e filtros no celular. Nenhum teste ou typecheck foi executado nesta etapa.

### 3. Revisar alertas de dependências

A instalação npm anterior reportou vulnerabilidades. Não foi executado `npm audit` nem aplicado correção automática; revisar os avisos separadamente antes de atualizar dependências.

## Alterações desta etapa

- Removido o fluxo e telas de autenticação.
- Removidos a exigência de UID e os filtros de proprietário nas tarefas.
- Atualizadas as regras para acesso público validado às coleções `tasks` e `deletedTasks`.
- Removido o script de migração que atribuía tarefas a contas.
- Atualizados README e quickstart com o aviso de acesso compartilhado e sem login.
