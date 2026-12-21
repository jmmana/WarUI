/** WarPivotGrid developer experience (A14): adapter bindings, typed config, event catalogue, testing helpers, code export, migration, diagnostics, bug reports and licence facts. */
export type { WarPivotGridFramework } from './pivot-dev-events.js';
export { pivotEventNames } from './pivot-dev-events.js';
export { getAdapterBindings, createPivotGrid, createPivotGridAction, isServerEnvironment, createPivotGridAlias } from './pivot-dev-adapters.js';
export type { WarPivotGridConfigIssue } from './pivot-dev-config.js';
export { createPivotConfig, getPivotConfigIssues, getFieldTypes } from './pivot-dev-config.js';
export type { WarPivotGridModuleInfo } from './pivot-dev-modules.js';
export { pivotModules, getBundleInspection } from './pivot-dev-modules.js';
export type { WarPivotGridLocatorLike } from './pivot-dev-testing.js';
export { createDeterministicSource, getPivotTableText, getPivotCell, WarPivotGridPage, handlePivotCellClick } from './pivot-dev-testing.js';
export { createConfigCode, parseLegacyConfig } from './pivot-dev-migration.js';
export type { WarPivotGridDiagnostic, WarPivotGridLicenseInfo } from './pivot-dev-diagnostics.js';
export { getConfigDiagnostics, createBugReport, pivotLicenseInfo } from './pivot-dev-diagnostics.js';
