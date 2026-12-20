/** WarPivotGrid developer experience (A14): adapter bindings, typed config, event catalogue, testing helpers, code export, migration, diagnostics, bug reports and licence facts. */
export type { WarPivotGridFramework } from './pivot-dev-events.js';
export { pivotEventNames } from './pivot-dev-events.js';
export { adapterBindings, createPivotGrid, pivotGridAction, isServerEnvironment, definePivotGridAs } from './pivot-dev-adapters.js';
export type { WarPivotGridConfigIssue } from './pivot-dev-config.js';
export { definePivotConfig, validatePivotConfig, inferFieldTypes } from './pivot-dev-config.js';
export type { WarPivotGridModuleInfo } from './pivot-dev-modules.js';
export { pivotModules, inspectBundle } from './pivot-dev-modules.js';
export type { WarPivotGridLocatorLike } from './pivot-dev-testing.js';
export { createDeterministicSource, readPivotTable, findPivotCell, WarPivotGridPage, clickPivotCell } from './pivot-dev-testing.js';
export { exportConfigCode, convertLegacyConfig } from './pivot-dev-migration.js';
export type { WarPivotGridDiagnostic, WarPivotGridLicenseInfo } from './pivot-dev-diagnostics.js';
export { diagnoseConfig, buildBugReport, pivotLicenseInfo } from './pivot-dev-diagnostics.js';
