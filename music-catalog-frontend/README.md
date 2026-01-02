# music-catalog-frontend

Front-end em Vue 3 + Vite para o catálogo musical pessoal, consumindo os serviços `auth-service` e `music-catalog-backend`.

## Tecnologias

- Vue 3, TypeScript, Vite
- Pinia para state management
- Vue Router com guardas de autenticação
- Ant Design Vue para UI
- Axios para chamadas HTTP
- Vitest + Vue Test Utils + Testing Library

## Configuração

1. **Instalar dependências**
   ```bash
   npm install
   ```
2. **Variáveis de ambiente**
   - Copie `.env.example` para `.env` e ajuste URLs caso necessário:
     ```env
     VITE_AUTH_API_URL="http://localhost:3001"
     VITE_BACKEND_API_URL="http://localhost:3000"
     ```
3. **Executar em desenvolvimento**
   ```bash
   npm run dev
   ```
4. **Build de produção**
   ```bash
   npm run build
   npm run preview
   ```
5. **Testes**
   ```bash
   npm test       # modo watch
   npm run test:unit  # execução única
   ```

## Arquitetura

- `src/modules/*` agrupa páginas e componentes por domínio (auth, tracks, spotify, stats)
- `src/store` concentra estados globais com Pinia (auth, tracks, spotify, stats)
- `src/api` contém clients Axios com interceptors de autenticação
- `src/layouts` possui layouts `AuthLayout` e `AppLayout`
- `src/components/common` guarda componentes reutilizáveis (headers, alerts, spinners)
- Testes ficam em `tests/unit` para componentes e stores, com `tests/e2e` reservado para integrações futuras

## Fluxos principais

- **Autenticação**: formulários em Ant Design Vue acionam `auth.store`, que chama o `auth-service`, persiste o token e usa o guard para proteger rotas
- **Biblioteca**: `tracks.store` busca faixas, aplica filtros e integra com a tabela Ant Design
- **Spotify**: tela dedicada para conectar e sincronizar via backend
- **Estatísticas**: consumo do endpoint `/stats/overview` com cards/resumo e top artistas

Sinta-se à vontade para ajustar ou expandir conforme evoluir o back-end.
