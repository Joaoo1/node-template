# AGENTS

## Arquitetura e inversão de dependências

- Organize funcionalidades em `src/modules/<domínio>` e separe os arquivos por tipo, usando diretórios como `entities`, `dtos`, `errors`, `repositories`, `services`, `utils` e `useCases`, além de `router.ts`.
- Cada caso de uso fica em `useCases/<NomeDoCasoDeUso>` com seu use case, controller, validator e testes relacionados.
- Entidades e regras de negócio não dependem de frameworks, banco, HTTP, sistema de arquivos ou outros módulos.
- Casos de uso dependem apenas de entidades, DTOs e contratos prefixados com `I`. Nunca importe implementações concretas de repositórios, SDKs ou serviços externos em um use case.
- Repositórios concretos implementam contratos como `IUsersRepository`. Controllers recebem casos de uso prontos e não instanciam banco ou repositórios.
- Instancie implementações concretas somente em `router.ts`, `app.ts`, `server.ts` ou outro composition root explícito e injete-as por construtor.
- Módulos não acessam arquivos internos de outros módulos. Quando uma integração entre domínios for inevitável, crie um contrato explícito e revise a direção da dependência.
- Não enfraqueça regras do Dependency Cruiser, exclusões de cobertura ou thresholds para fazer uma alteração passar sem autorização explícita.

## Segurança obrigatória

- Trate todo dado externo como não confiável: body, params, query, headers, cookies, filas, webhooks, arquivos e respostas de terceiros.
- Valide na borda com schemas estritos, limites de tamanho, formato e faixa. Passe ao caso de uso somente os campos validados; nunca faça mass assignment de `request.body`.
- Sanitização deve ser adequada ao destino. Use queries parametrizadas para SQL e encoding/escaping no ponto de saída para HTML, shell, logs ou outros interpretadores. Não invente sanitização genérica.
- Autenticação não substitui autorização. Todo acesso a recurso privado deve filtrar por `resourceId` e pelo identificador confiável do proprietário/tenant no repositório. Não consulte apenas pelo ID e autorize depois.
- Crie testes negativos de autorização: usuário de outro tenant, usuário sem papel exigido, recurso inexistente e tentativa de alterar proprietário ou campos privilegiados.
- Aplique rate limit global e limites mais restritos em login, recuperação de senha, criação de conta, uploads e operações caras. Configure `trust proxy` somente conforme a topologia real.
- Nunca registre senhas, tokens, cookies, chaves, headers de autorização, payloads sensíveis ou detalhes internos de exceções. Respostas 5xx devem ser genéricas.
- Nunca coloque segredos no código, exemplos, testes, imagem Docker ou Git. Arquivos `.env*` permanecem ignorados; exemplos usam nomes sem valores reais.
- Para URLs fornecidas pelo usuário, previna SSRF com allowlist de protocolo/host, resolução segura e bloqueio de redes privadas. Para uploads, valide tamanho, tipo real, nome e local de armazenamento.
- Use algoritmos consolidados para senhas e tokens; não implemente criptografia própria. Compare segredos de forma segura e defina expiração, rotação e revogação.
- Mantenha headers seguros, limite de JSON e respostas sem identificação desnecessária de tecnologia. CORS deve usar allowlist explícita quando for habilitado.
- Antes de concluir código de API, revise OWASP Top 10, IDOR/BOLA, rate limits, validação, exposição de dados e caminhos de erro relevantes à alteração.

## Critérios obrigatórios de qualidade

- Todo arquivo de produção aplicável deve manter 100% de statements, branches, functions e lines em `npm run test:coverage`.
- Testes devem validar comportamento e falhas; cobertura de linha sem assertions relevantes não é suficiente. Execute `npm run test:mutation` para medir a força dos testes.
- Execute `npx biome check` informando explicitamente os arquivos e diretórios alterados, `npm run dependencies:check`, `npm run typecheck`, `npm run test:coverage` e `npm run security:audit` antes de concluir.
- Execute `npm run build` e valide a imagem Docker quando a mudança afetar build, runtime, dependências ou deployment.
- Corrija todas as falhas causadas pela alteração. Se uma checagem não puder rodar por causa externa ou preexistente, informe isso claramente.

## Banco de dados e migrations

- Use Kysely para queries e schema. Mantenha o contrato central do banco em `src/database/types.ts` e injete `Kysely<Database>` nos repositórios concretos.
- Migrations são imutáveis depois de compartilhadas. Para alterar um schema já publicado, crie outra migration.
- Faça migrations compatíveis com deploy gradual quando houver múltiplas versões da aplicação em execução e teste rollback ou estratégia de recuperação.
- Nunca concatene entrada em SQL; use parâmetros e aplique autorização/tenant scope também nas consultas de escrita.
- Sempre que criar uma migration, execute `npm run db:migrate:dev` antes de concluir.

## Documentação e commits

- Salve documentação e textos visíveis ao usuário em UTF-8 com BOM, especialmente quando houver português.
- Sugira mensagens de commit em inglês, sem escopo, no formato `tipo: descrição`.
