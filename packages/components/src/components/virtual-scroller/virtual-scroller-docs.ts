/**
 * Documentation tooling (A14): source generated from controls, an API
 * reference read from type declarations, behaviour checks and the migration
 * maps. It runs offline and imports nothing outside the package.
 */

export {
  type WarControlValue,
  copyWarSource,
  warControlsFromQuery,
  warControlsToProps,
  warControlsToQuery,
  warControlsToSource,
} from './virtual-scroller-docs-controls.js';
export {
  type WarApiCoverage,
  type WarApiEntry,
  checkWarApi,
  extractWarApi,
  filterWarApi,
} from './virtual-scroller-docs-api.js';
export {
  type WarBehaviorCheck,
  type WarBehaviorResult,
  runWarBehaviorChecks,
} from './virtual-scroller-docs-behavior.js';
export {
  type WarMigrationConcept,
  type WarVirtualAdapterOptions,
  checkWarMigrationSnippets,
  createWarVirtualAdapter,
  findWarExternalAssets,
  warDocsPrivacyStatement,
  warFixedSizeMigration,
  warHeadlessMigration,
  warVirtualAdapterPolicy,
} from './virtual-scroller-docs-migration.js';
