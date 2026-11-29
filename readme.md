# DocumentFlow

Aplicação Full Stack para upload local de documentos e gestão de comentários por documento. Desenvolvida para a prova técnica de Estágio Desenvolvedor Full Stack.

Link: https://upload-maneger.vercel.app/

## Funcionalidades

- Upload de documentos PDF, JPG e PNG (limite de 10 MB).
- Título obrigatório e descrição opcional.
- Armazenamento local em `backend/uploads` e persistência dos metadados no PostgreSQL.
- Listagem de documentos com título e data de envio.
- Download do arquivo selecionado.
- Inclusão e histórico de comentários associados ao documento correto, com data e hora de registro.
- Exclusão de documento e comentários relacionados em cascata.
- Painel com resumo da biblioteca, busca por título/arquivo e detalhes do documento selecionado.
- Estados vazios e formulário de envio com orientações para os formatos aceitos.
- Interface responsiva para desktop, tablet e celular.

## Tecnologias

- Frontend: React, TypeScript e Vite.
- Backend: Node.js, Express e TypeScript.
- Banco de dados: PostgreSQL com Prisma ORM.
- Upload: Multer.

## Estrutura de dados

`Document` possui título, descrição opcional, caminho do arquivo, tipo MIME e data de criação. `Comment` possui texto, data de criação e `documentId`, uma chave estrangeira para `Document`. Ao excluir um documento, seus comentários são excluídos em cascata.

## Execução local

### Pré-requisitos

- Node.js 20 ou superior.
- PostgreSQL em execução.

### Backend

```bash
cd backend
npm install
```

Crie `backend/.env`:

```env
PORT=3000
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO?schema=public"
```

Execute as migrations e inicie a API:

```bash
npx prisma migrate dev
npm run dev
```

### Frontend

```bash
cd frontend
npm install
```

Crie `frontend/.env`:

```env
APP_API_ROUTE=http://localhost:3000
```

Inicie a interface:

```bash
npm run dev
```

## Rotas da API

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/documents` | Envia um PDF, JPG ou PNG. Campos: `title`, `description` opcional e `file`. |
| `GET` | `/documents` | Lista documentos com seus comentários. |
| `GET` | `/documents/:id` | Retorna um documento e seu histórico de comentários. |
| `GET` | `/documents/:id/download` | Faz o download do arquivo do documento. |
| `PUT` | `/documents/:id` | Atualiza título e/ou descrição. |
| `DELETE` | `/documents/:id` | Exclui o documento e seus comentários. |
| `POST` | `/documents/:documentId/comments` | Cria um comentário vinculado ao documento. |
| `GET` | `/documents/:documentId/comments` | Lista comentários de um documento. |

## Verificação

```bash
cd backend && npx tsc --noEmit
cd frontend && npm run lint && npm run build
```

## Deploy em produção

O deploy de produção desta versão ainda está pendente. O frontend e a API precisam ser publicados separadamente:

1. **Frontend** — configure o diretório `frontend` como raiz do projeto, use `npm run build` como comando de build e `dist` como diretório de saída. Defina `APP_API_ROUTE` com a URL pública da API.
2. **Backend** — publique o diretório `backend` em um host Node.js, com `npm start` como comando de execução e as variáveis `PORT` e `DATABASE_URL` configuradas. Execute `npx prisma migrate deploy` para aplicar as migrations de produção.
3. **Arquivos enviados** — a API grava os uploads em `backend/uploads`. O host do backend precisa oferecer disco persistente nesse caminho; caso contrário, substitua o armazenamento local por um serviço de arquivos antes de publicar.
4. Configure o PostgreSQL de produção e confirme que o frontend consegue acessar a API publicada.

Não inclua credenciais ou valores secretos neste arquivo. Cadastre-os como variáveis de ambiente no provedor de hospedagem.

## Observações

- Não há autenticação, conforme o escopo da prova.
- O armazenamento é local. Em plataformas com sistema de arquivos efêmero, use armazenamento persistente ou um serviço de arquivos para preservar uploads após reinicializações.
