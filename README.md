# Node API Template

Template de API Node.js com TypeScript, Express, PostgreSQL e Kysely, organizado em módulos por domínio e arquivos separados por tipo. A base inclui validação estrita de entrada, headers de segurança, limites de requisição, rate limiting, inversão de dependências verificável e uma API de exemplo.

## Requisitos

- Node.js 24 ou superior
- npm 11 ou superior
- Docker com Compose (opcional)

## Início rápido

```powershell
Copy-Item environment.example .env
npm ci
npm run db:migrate:dev
npm run dev
```

A API inicia em `http://localhost:3000`. Verifique `GET /health` ou crie um usuário de exemplo com `POST /api/v1/users` e o body abaixo:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com"
}
```

O módulo de exemplo persiste usuários no PostgreSQL por meio de um repositório Kysely. Para iniciar API e banco em containers, use `docker compose up --build`.

## Estrutura

```text
src/
  common/                  # Código transversal sem dependência dos domínios
  config/                  # Configuração validada no startup
  database/                # Kysely, tipos e migrations
  libs/core/               # Implementações técnicas reutilizáveis e seus contratos
  modules/
    users/
      dtos/                # Contratos de entrada
      entities/            # Entidades e regras do domínio
      errors/              # Erros específicos do módulo
      repositories/        # Interfaces e implementações Kysely
      useCases/            # Use case, controller e validator por operação
      router.ts            # Rotas e composição do módulo
  app.ts                   # Composition root da aplicação
  server.ts                # Entrada do processo
```

O Dependency Cruiser bloqueia dependências circulares, acesso direto entre domínios e violações da direção das camadas. As orientações obrigatórias de arquitetura e segurança estão em `AGENTS.md`.

## Checagens locais

```powershell
npm run typecheck
npm run lint
npm run dependencies:check
npm run test:coverage
npm run security:audit
npm run test:mutation
npm run db:migrate:dev
npm run build
docker build --target production -t node-api-template:local .
```

O `typecheck` confere o código de produção (`tsconfig.json`, usado no build) e também os testes (`tsconfig.test.json`), já que o Vitest não verifica tipos. A cobertura mínima é 100% para statements, branches, functions e lines. O mutation score mínimo é 90%.

## CI e CD

Pull requests para `main` e `develop` executam tipos, Biome, regras de arquitetura, cobertura, auditoria de dependências de produção, migration e rollback em PostgreSQL, testes de mutação e build da imagem. Um push nessas branches publica imagens com tags de branch e SHA no GitHub Container Registry (GHCR), com SBOM e proveniência.

O workflow de publicação usa apenas `GITHUB_TOKEN`. Nas configurações do repositório, mantenha a permissão de packages habilitada e proteja `main` e `develop` exigindo todos os jobs da CI antes do merge. O Dependabot (`.github/dependabot.yml`) abre PRs semanais para dependências npm, GitHub Actions e a imagem base do Docker.

## Variáveis de ambiente

O Git ignora deliberadamente qualquer arquivo `.env*`. O arquivo versionado `environment.example` contém apenas nomes e valores locais não sensíveis. Nunca renomeie um arquivo real de segredos para escapar dessa regra.

| Variável | Padrão | Uso |
|---|---:|---|
| `NODE_ENV` | `development` | Ambiente de execução |
| `PORT` | `3000` | Porta HTTP |
| `TRUST_PROXY` | `false` | Confiança no proxy reverso; habilite apenas com topologia conhecida |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Janela do limite global |
| `RATE_LIMIT_MAX` | `100` | Máximo global por janela |
| `WRITE_RATE_LIMIT_MAX` | `20` | Máximo para endpoints de escrita por janela |
| `DB_HOST` | `localhost` | Host do PostgreSQL |
| `DB_PORT` | `5432` | Porta do PostgreSQL |
| `DB_NAME` | `node_template` | Nome do banco |
| `DB_USER` | `postgres` | Usuário do banco |
| `DB_PASSWORD` | obrigatório | Senha do banco; nunca versionar |
| `DB_SSL` | `false` | Habilita TLS com validação do certificado |
| `DB_POOL_MAX` | `10` | Máximo de conexões no pool |

As migrations (`db:migrate`, `db:rollback`) leem apenas as variáveis `DB_*`, por meio de `loadDatabaseConfig`. Variáveis novas da aplicação não afetam o container nem o job de migration.
