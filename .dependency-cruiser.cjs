/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular-dependencies',
      comment: 'Circular dependencies make module initialization and maintenance unsafe.',
      severity: 'error',
      from: { path: '^src/' },
      to: { circular: true },
    },
    {
      name: 'no-cross-domain-dependencies',
      comment: 'Domain modules communicate through explicit shared contracts, never through another module internals.',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/[^/]+/',
        pathNot: '^src/modules/$1/',
      },
    },
    {
      name: 'use-cases-must-use-repository-contracts',
      comment: 'Use cases depend on repository interfaces, never concrete repository implementations.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/useCases/.+UseCase\\.ts$' },
      to: {
        path: '^src/modules/[^/]+/repositories/(?!I[A-Z]).+\\.ts$',
      },
    },
    {
      name: 'use-cases-must-not-use-infrastructure',
      comment: 'Use cases receive infrastructure concerns through interfaces.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/useCases/.+UseCase\\.ts$' },
      to: { path: '^src/(?:database|modules/[^/]+/router\\.ts$)' },
    },
    {
      name: 'use-cases-must-not-use-node-infrastructure',
      comment: 'Platform concerns such as crypto, file systems, network, and databases enter through interfaces.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/useCases/.+UseCase\\.ts$' },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'controllers-must-not-create-repositories',
      comment: 'Controllers receive use cases and never import concrete repositories.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/useCases/.+Controller\\.ts$' },
      to: { path: '^src/modules/[^/]+/repositories/(?!I[A-Z]).+\\.ts$' },
    },
    {
      name: 'entities-dtos-and-errors-are-inner-code',
      comment:
        'Entities, DTOs, and errors do not depend on routers, controllers, use cases, repositories, or database code.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/(?:entities|dtos|errors)/' },
      to: { path: '^src/(?:database|modules/[^/]+/(?:router\\.ts$|useCases|repositories))' },
    },
    {
      name: 'shared-code-must-not-depend-on-modules',
      comment: 'Shared code cannot depend on a business module.',
      severity: 'error',
      from: { path: '^src/common/' },
      to: { path: '^src/modules/' },
    },
    {
      name: 'no-production-orphans',
      comment: 'Production files must be connected to an application entry point.',
      severity: 'error',
      from: {
        orphan: true,
        path: '^src/',
        pathNot: [
          '\\.(?:spec|test)\\.ts$',
          '^src/server\\.ts$',
          '^src/database/(?:migrator|downMigrator)\\.ts$',
          '^src/database/migrations/',
        ],
      },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
  },
};
