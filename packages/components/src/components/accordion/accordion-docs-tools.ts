/** Documentation tooling of the accordion: quick start, API reference, diagnostics, theming, migration and example project. */
export type { WarAccordionFramework, WarAccordionQuickStartExpanded, WarAccordionQuickStartOptions, WarAccordionQuickStart, WarAccordionConfig, WarAccordionSourceOptions } from './accordion-docs-quickstart.js';
export { accordionQuickStart, applyQuickStart, WAR_ACCORDION_CONFIG_DEFAULTS, accordionConfigDiff, applyAccordionConfig, generateAccordionSource } from './accordion-docs-quickstart.js';
export type { WarAccordionApiSection, WarAccordionApiMember, WarAccordionBehaviourNote, WarAccordionNoteStatus, WarAccordionHover, WarAccordionLogEntry, WarAccordionEventLog } from './accordion-docs-reference.js';
export { buildAccordionApiReference, filterAccordionApi, accordionBehaviourNotes, verifyBehaviourNotes, parseDeclarationDocs, hoverText, WAR_ACCORDION_LOGGED_EVENTS, createAccordionEventLog } from './accordion-docs-reference.js';
export type { WarAccordionPlaygroundMethod, WarAccordionMethodCall, WarAccordionSingleProps, WarAccordionMultipleProps, WarAccordionProps, WarAccordionDiagnostic, WarAccordionControlAnalysis, WarAccordionWarningCode, WarAccordionWarning, WarAccordionDiagnoseInput, WarWarning, WarAccordionWarningConfig } from './accordion-docs-diagnostics.js';
export { callAccordionMethod, diagnoseAccordionProps, analyzeAccordionControl, diagnoseAccordionConfig, configureWarAccordionWarnings, resetWarAccordionWarnings, reportAccordionWarnings } from './accordion-docs-diagnostics.js';
export type { WarAccordionIconStyle, WarAccordionTokenSpec, WarAccordionThemeValues, WarAccordionTokenFormat, WarAccordionTokenExportOptions } from './accordion-docs-theming.js';
export { accordionIndicatorRenderer, accordionHeaderRenderer, WAR_ACCORDION_THEME_TOKENS, validateAccordionToken, applyAccordionTokens, exportAccordionTokens, importAccordionTokens } from './accordion-docs-theming.js';
export type { WarAccordionMigrationScenario, WarAccordionMappingRow, WarAccordionMigration, WarAccordionLibraryPattern, WarAccordionTranslation, WarAccordionManifest } from './accordion-docs-migration.js';
export { migrateCollapse, accordionLibraryMapping, translateLegacyAccordionOptions, buildCustomElementsManifest } from './accordion-docs-migration.js';
export type { WarAccordionTypeDiagnostic, WarAccordionTelemetryCounters, WarAccordionTelemetryMonitor } from './accordion-docs-template-check.js';
export { checkAccordionTemplate, createTelemetryMonitor } from './accordion-docs-template-check.js';
export type { WarAccordionInteraction, WarAccordionProjectOptions, WarAccordionProjectFiles } from './accordion-docs-project.js';
export { attachAccordionInstrumentation, buildExampleProject, crc32, createZip } from './accordion-docs-project.js';
