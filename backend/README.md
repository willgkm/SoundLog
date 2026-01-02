# backend

Serviço REST em Node.js/Express + TypeScript para gerenciar o catálogo musical pessoal de usuários com sincronização da biblioteca do Spotify.

## Tecnologias

- Node.js 18+, Express, TypeScript
- Prisma ORM + PostgreSQL
- Integração com Spotify Web API (Axios)
- JWT para autenticação via middleware
- Jest + Supertest para testes unitários e de integração

## Configuração

1. **Instalar dependências**
   ```bash
   npm install
   ```
2. **Variáveis de ambiente**
   - Copie `.env.example` para `.env` e ajuste valores (`DATABASE_URL`, `JWT_SECRET`, credenciais do Spotify etc.).
3. **Banco de dados**
   - Crie um banco PostgreSQL conforme o `DATABASE_URL`.
   - Rode as migrações:
     ```bash
     npx prisma migrate dev
     ```
4. **Execução em desenvolvimento**
   ```bash
   npm run dev
   ```
5. **Build & produção**
   ```bash
   npm run build
   npm start
   ```

## Testes

- Todos: `npm test`
- Unitários: `npm run test:unit`
- Integração: `npm run test:integration`

Configure `DATABASE_URL` apontando para um banco isolado antes de rodar os testes de integração, pois eles utilizam Prisma diretamente.
