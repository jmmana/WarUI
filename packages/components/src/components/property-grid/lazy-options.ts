/**
 * The options only the loaded grid reads. They are made reactive here, so that
 * their names are not part of the first download. Before this runs they are
 * plain fields, which is enough: there is nothing to draw again yet.
 */
import type { WarPropertyGrid } from './war-property-grid.js';

const NAMES =
  'onValueChange discovery arrays history computed announceComputed autoRefresh refreshIntervalMs conflictPolicy selector proxyMode notifyVia collections loadTimeoutMs cycles maxDepth diagnostics groupByCategory defaultCategory categoryOrder sortMode sorting virtualization selectedProperty searchOptions showHiddenProperties inferDescriptors inferenceDepth inferenceRules showModifiedIndicator highlightNonDefault trackDirty showResetButton showRevertButton resetShortcut showChangeSummary changeSummaryPosition summaryFormatter inlineDiff diffAgainst diffFormatter confirmReset modifiedFilter resetMode nullMeansDefault showExplicitDefaults propagateModifiedState defaultContext typeComparers defaultComparer floatTolerance showCategoryBadges categoryBadgeMode nonDefaultIndicator dirtyIndicator indicatorRenderer invalidCommitPolicy showHelpPanel helpPanelPosition descriptionRenderer showDescriptionTooltips descriptorOverrides descriptorSource descriptorSources sourcePrecedence mergeStrategy mergeFieldStrategies schema schemaOptions schemaKeywordMapping diagnosticsLevel showDiagnosticsOverlay strictDescriptors translateText locale showMissingKeys inheritMetadata metaMergeStrategy descriptorProviders progressiveDescriptors loadingTemplate multiObjectAggregation multiObjectCommitPolicy schemaMessageOverrides guardUnsavedChanges guardPrompt descriptionPanel a11y help infoTooltip keyboard messages showMessageKeys fallbackLocales missingMessageStrategy pluralRules layoutDirection labelResolver loadMessages numberFormatter numberParser acceptLatinDigits timeZone calendar dateParser indentSize caretIcon bidiIsolation revealBidiControls valueRenderer minColumnWidth keyboardMap popupPlacement tooltipPlacement navigationMode firstDayOfWeek'.split(
    ' ',
  );

const ready = new WeakSet<object>();

/** Defines the accessors on the class and moves over what was already set. */
export function applyLazyOptions(host: WarPropertyGrid): void {
  const element = host.constructor as typeof WarPropertyGrid;
  if (!ready.has(element)) {
    ready.add(element);
    for (const name of NAMES)
      element.createProperty(name, { attribute: false });
  }
  const fields = host as unknown as Record<string, unknown>;
  for (const name of NAMES) {
    if (!Object.hasOwn(host, name)) continue;
    const value = fields[name];
    delete fields[name];
    fields[name] = value;
  }
}
