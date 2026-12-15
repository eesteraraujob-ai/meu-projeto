# TODO — Próximos passos

O app usa Firebase Cloud Firestore para tarefas e lixeira, SQLite local para preferências e Firebase Authentication por e-mail/senha para proteger os dados.

## Pendências operacionais

### 1. Configurar e publicar segurança no Firebase

- Habilitar o provedor E-mail/senha em Firebase Authentication.
- Publicar `firestore.rules` no projeto Firebase correto usando Firebase CLI.
- Criar a conta desejada no app e copiar seu UID na tela de perfil.
- Executar a migração de tarefas antigas conforme o README: primeiro simulação, conferir projeto/UID/totais e só então usar `--apply`.
- Nunca colocar a chave administrativa no app ou no Git; removê-la/revogá-la após a migração.

Esses passos remotos não foram executados nesta etapa.

### 2. Validar a implementação

Após autorização explícita, verificar o typecheck e o fluxo no Expo Go: cadastro, login persistente, redefinição de senha, logout, CRUD e lixeira; confirmar também isolamento entre duas contas e acesso às tarefas legadas após migração. Nenhum teste, typecheck, build, servidor Expo, deploy ou migração foi executado nesta etapa.

### 3. Revisar alertas de dependências

A instalação npm mais recente reportou 37 vulnerabilidades: 11 moderadas, 25 altas e 1 crítica. Não foi executado `npm audit` nesta etapa nem aplicado `npm audit fix`. Revisar os detalhes antes de decidir atualizações, especialmente a dependência de desenvolvimento `firebase-admin`.

## Implementado nesta etapa (ainda sem validação em execução)

- Cadastro, login e redefinição de senha por e-mail com persistência de sessão React Native via AsyncStorage.
- Proteção das rotas da aplicação para usuários autenticados.
- Associação das tarefas a `ownerUid`, consultas limitadas à conta atual e operações atômicas de excluir/restaurar.
- Regras Firestore por proprietário e configuração do arquivo no Firebase CLI.
- Script administrativo de migração das coleções `tasks` e `deletedTasks`, sem gravação por padrão e com `--apply` explícito.
- UID e e-mail da conta visíveis no perfil; ação de logout.
- Documentação de configuração, deploy das regras e migração legada atualizada.
