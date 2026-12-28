import type { ElementModel } from './model-types.ts';

const INHERITED_TYPE_PREFIXES: Readonly<Record<string, readonly string[]>> = {
  WarImageViewer: ['WarTile'],
  WarImageComparer: ['WarTile'],
  WarDashboardLayout: ['Dashboard'],
  WarWorkflowDesigner: ['Workflow'],
  WarMaskedInput: ['WarTextBox'],
  WarPieChart: ['WarChart'],
  WarScatterChart: ['WarChart', 'WarScatter'],
  WarRadarChart: ['WarChart'],
  WarFunnelChart: ['WarChart'],
  WarSankeyDiagram: ['WarChart'],
  WarWordCloud: ['WarChart'],
  WarOrgChart: ['WarChart'],
  WarHeatmap: ['WarChart'],
  WarTreemap: ['WarChart', 'WarHierarchy'],
  WarSunburst: ['WarChart', 'WarHierarchy'],
  WarCandlestickChart: ['WarChart'],
  WarCurrencyInput: ['WarNumericTextBox'],
  WarComboBox: ['WarAutocomplete'],
  WarDropdown: ['WarPopover'],
  WarContextMenu: ['WarDropdown', 'WarPopover'],
  WarAppBar: ['WarMenuBar'],
  WarSpeedDial: ['WarFab'],
  WarSplitButton: ['WarDropdown', 'WarPopover'],
  WarDropdownButton: ['WarSplitButton', 'WarDropdown', 'WarPopover'],
  WarChatMessage: ['WarChat'],
  WarChatComposer: ['WarChat'],
  WarChatMarkdown: ['WarChat'],
  WarChatTypingIndicator: ['WarChat'],
  WarChatSteps: ['WarChat'],
  WarChatCodeBlock: ['WarChat'],
  WarQueryBuilder: ['Query'],
  WarSpreadsheet: ['WarWork', 'WarXlsx'],
};

/** Matches the type names of an element, written without repeats, in a stable order. */
function listUniqueMatches(source: string, pattern: RegExp): string[] {
  return [...new Set(source.match(pattern) ?? [])].sort();
}

/** Adds every type that matches the pattern and is not in the list yet. */
function addMissingTypes(types: string[], source: string, pattern: RegExp): void {
  for (const name of source.match(pattern) ?? []) if (!types.includes(name)) types.push(name);
}

/** Lists the public types the element's own prefix, family stem and parents give. */
function listOwnTypes(element: ElementModel, source: string): string[] {
  const prefix = element.name;
  // Subclasses also expose the public types of the element they extend.
  // Sibling elements (WarAccordionItem/WarAccordionList) share their family stem.
  const words = prefix.match(/[A-Z][a-z0-9]*/g) ?? [];
  const stem = words.length > 2 ? words.slice(0, -1).join('') : '';
  const prefixes = [prefix, ...(stem ? [stem] : []), ...(INHERITED_TYPE_PREFIXES[prefix] ?? [])];
  // WarChat extras also use the un-prefixed chat data types (ChatMessage, ChatAttachment, ...).
  const chatTypes = prefix.startsWith('WarChat')
    ? '|Chat[A-Z][A-Za-z0-9_]*|StreamMetrics|WarChat[A-Za-z0-9_]+'
    : '';
  const componentTypePattern = new RegExp(
    `\\b(?:(?:${prefixes.join('|')})[A-Za-z0-9_]+${chatTypes})\\b`,
    'g',
  );
  return (
    [...new Set(source.match(componentTypePattern) ?? [])]
      // `nativeTypeImport` already brings the event map of native-typed elements.
      .filter((name) => name !== prefix && name !== `${prefix}Props` && name !== element.eventMap)
      .sort()
  );
}

/** Adds the option types of the elements whose public types follow their own naming. */
function addFamilyTypes(componentTypes: string[], prefix: string, source: string): void {
  // WarKanban data types are named Kanban* and ship from the components package.
  if (prefix === 'WarKanban') addMissingTypes(componentTypes, source, /\bKanban[A-Z][A-Za-z0-9_]*\b/g);
  // War code view option types are plain aliases of the core namespace; the components package re-exports them.
  if (prefix === 'WarCodeView') {
    for (const name of ['CodeDiagnostic', 'FormatSqlOptions', 'LineRange', 'SchemaDef', 'TokenOverlay'])
      if (new RegExp(`\\b${name}\\b`).test(source) && !componentTypes.includes(name))
        componentTypes.push(name);
  }
  // WarTransferList public types are named Transfer* (plus WarTransferTokenOverrides) and ship from the components pack
  if (prefix === 'WarTransferList')
    addMissingTypes(componentTypes, source, /\b(?:Transfer[A-Z][A-Za-z0-9_]*|WarTransferTokenOverrides)\b/g);
}

/** Adds the types of the elements whose public names do not start with the element name. */
function addBoardTypes(componentTypes: string[], prefix: string, source: string): void {
  // WarKanban public types are named Kanban* (plus BoardTemplate).
  if (prefix === 'WarKanban')
    addMissingTypes(componentTypes, source, /\b(?:Kanban[A-Z][A-Za-z0-9_]*|BoardTemplate)\b/g);
}

/** Adds the types of the select, picker and autocomplete families, which ship from the components package. */
function addInputFamilyTypes(componentTypes: string[], prefix: string, source: string): void {
  // WarMultiSelect public types are named MultiSelect* / Ms* and ship from the components package.
  if (prefix === 'WarMultiSelect')
    addMissingTypes(componentTypes, source, /\b(?:MultiSelect|Ms)[A-Z][A-Za-z0-9_]*\b/g);
  // WarDateTimePicker day-annotation types are named WarDay* / WarHeatmap* and ship from the components package.
  if (prefix === 'WarDateTimePicker')
    addMissingTypes(componentTypes, source, /\bWar(?:Day|Heatmap)[A-Z][A-Za-z0-9_]*\b/g);
  // WarAutocomplete and WarComboBox public types are named AutoComplete* and ship from the components package.
  if (prefix === 'WarAutocomplete' || prefix === 'WarComboBox')
    addMissingTypes(componentTypes, source, /\bAutoComplete[A-Z][A-Za-z0-9_]*\b/g);
  // WarCascadingSelect public types are named Cascading* and ship from the components package.
  if (prefix === 'WarCascadingSelect')
    addMissingTypes(componentTypes, source, /\bCascading[A-Z][A-Za-z0-9_]*\b/g);
}

/** Lists the diagram types that come from core; the element's own option types go into componentTypes. */
function splitDiagramTypes(componentTypes: string[], prefix: string, source: string): string[] {
  // Option types declared by the diagram element itself ship from the components package.
  const diagramElementTypes = new Set(['DiagramExportNode', 'DiagramPortOptions', 'DiagramTransformOptions']);
  const allDiagramTypes =
    prefix === 'WarDiagram' ? listUniqueMatches(source, /\bDiagram[A-Z][A-Za-z0-9_]*\b/g) : [];
  componentTypes.push(...allDiagramTypes.filter((n) => diagramElementTypes.has(n)));
  return allDiagramTypes.filter((n) => !diagramElementTypes.has(n));
}

/** Adds the WarDock* types of the dock manager, which ship from the components package. */
function addDockComponentTypes(componentTypes: string[], prefix: string, source: string): void {
  // WarDockManager types are named WarDock*; layout types come from core as Dock*.
  const dockComponentTypes =
    prefix === 'WarDockManager'
      ? [
          ...new Set(
            (source.match(/\bWarDock(?!Manager)[A-Z][A-Za-z0-9_]*\b/g) ?? []).filter(
              (name) => !componentTypes.includes(name),
            ),
          ),
        ].sort()
      : [];
  componentTypes.push(...dockComponentTypes);
}

/** Lists the data-source types that Autocomplete-family elements take from the core package. */
function listListboxTypes(prefix: string, source: string): string[] {
  if (prefix !== 'WarAutocomplete' && prefix !== 'WarComboBox') return [];
  return [
    'AdapterHooks',
    'AsyncMessages',
    'DataAdapter',
    'LruCacheOptions',
    'OptionItem',
    'Page',
    'SectionProvider',
  ].filter((name) => new RegExp(`\\b${name}\\b`).test(source));
}

/** Imports public component event/property types in generated wrappers. */
export function publicTypeImport(element: ElementModel): string {
  const source = [
    ...element.properties.map(({ type }) => type),
    ...element.events.map(({ type }) => type),
  ].join(' ');
  const prefix = element.name;
  const componentTypes = listOwnTypes(element, source);
  addFamilyTypes(componentTypes, prefix, source);
  addBoardTypes(componentTypes, prefix, source);
  const diagramTypes = splitDiagramTypes(componentTypes, prefix, source);
  addDockComponentTypes(componentTypes, prefix, source);
  addInputFamilyTypes(componentTypes, prefix, source);
  componentTypes.sort();
  const listboxTypes = listListboxTypes(prefix, source);
  const dockTypes =
    prefix === 'WarDockManager' ? listUniqueMatches(source, /\bDock[A-Z][A-Za-z0-9_]*\b/g) : [];
  return [
    componentTypes.length
      ? `import type { ${componentTypes.join(', ')} } from '@warlockcode/warui';`
      : '',
    diagramTypes.length
      ? `import type { ${diagramTypes.join(', ')} } from '@warlockcode/warui-core';`
      : '',
    dockTypes.length
      ? `import type { ${dockTypes.join(', ')} } from '@warlockcode/warui-core';`
      : '',
    listboxTypes.length
      ? `import type { ${listboxTypes.join(', ')} } from '@warlockcode/warui-core';`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}
