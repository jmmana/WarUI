import { expandAliases } from './aliases.ts';

export interface PropertyModel {
  name: string;
  type: string;
  attribute?: string;
}

export interface EventModel {
  name: string;
  callback: string;
  type: string;
}

/** A property the user can change, with the event that reports the change. */
export interface TwoWayModel {
  property: 'value' | 'open' | 'opened';
  event: string;
}

const openModel: TwoWayModel = { property: 'open', event: 'war-open-change' };

export const twoWayModels: Readonly<Record<string, TwoWayModel>> = {
  'war-alert-dialog': openModel,
  'war-anchor': { property: 'value', event: 'war-value-change' },
  'war-bottom-sheet': openModel,
  'war-context-menu': openModel,
  'war-drawer': openModel,
  'war-lightbox': { property: 'opened', event: 'war-open-change' },
  'war-tour': { property: 'opened', event: 'war-open-change' },
  'war-dropdown': openModel,
  'war-dropdown-button': openModel,
  'war-modal': openModel,
  'war-popover': openModel,
  'war-split-button': openModel,
  'war-speed-dial': openModel,
  'war-window': openModel,
  'war-tabs': { property: 'value', event: 'war-value-change' },
  'war-gauge': { property: 'value', event: 'war-value-change' },
  'war-timeline': { property: 'value', event: 'war-value-change' },
};

/** Elements whose class lives in a module that does not load all of the element. */
const registrationOverrides: Readonly<Record<string, string>> = {
  'war-gauge': 'components/gauge/war-gauge',
};

export interface ElementModel {
  model?: TwoWayModel;
  name: string;
  tag: string;
  properties: PropertyModel[];
  events: EventModel[];
  slots: string[];
  formAssociated: boolean;
  nativeModule?: string;
  /** Package subpath whose import registers the element. */
  registration?: string;
  eventMap?: string;
}

const inheritedTypePrefixes: Readonly<Record<string, readonly string[]>> = {
  WarImageViewer: ['WarTile'],
  WarImageComparer: ['WarTile'],
  WarDashboardLayout: ['Dashboard'],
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
};

/** Imports public component event/property types in generated wrappers. */
export function publicTypeImport(element: ElementModel): string {
  const source = [
    ...element.properties.map(({ type }) => type),
    ...element.events.map(({ type }) => type),
  ].join(' ');
  const prefix = element.name;
  // Subclasses also expose the public types of the element they extend.
  // Sibling elements (WarAccordionItem/WarAccordionList) share their family stem.
  const words = prefix.match(/[A-Z][a-z0-9]*/g) ?? [];
  const stem = words.length > 2 ? words.slice(0, -1).join('') : '';
  const prefixes = [
    prefix,
    ...(stem ? [stem] : []),
    ...(inheritedTypePrefixes[prefix] ?? []),
  ];
  // WarChat extras also use the un-prefixed chat data types (ChatMessage, ChatAttachment, ...).
  const chatTypes = prefix.startsWith('WarChat')
    ? '|Chat[A-Z][A-Za-z0-9_]*|StreamMetrics|WarChat[A-Za-z0-9_]+'
    : '';
  const componentTypePattern = new RegExp(
    `\\b(?:(?:${prefixes.join('|')})[A-Za-z0-9_]+${chatTypes})\\b`,
    'g',
  );
  const componentTypes = [...new Set(source.match(componentTypePattern) ?? [])]
    // `nativeTypeImport` already brings the event map of native-typed elements.
    .filter(
      (name) => name !== prefix && name !== `${prefix}Props` && name !== element.eventMap,
    )
    .sort();
  // War code view option types are plain aliases of the core namespace; the components package re-exports them.
  if (prefix === 'WarCodeView') {
    for (const name of ['CodeDiagnostic', 'FormatSqlOptions', 'LineRange', 'SchemaDef', 'TokenOverlay'])
      if (new RegExp(`\\b${name}\\b`).test(source) && !componentTypes.includes(name))
        componentTypes.push(name);
  }
  // WarTransferList public types are named Transfer* (plus WarTransferTokenOverrides) and ship from the components package.
  if (prefix === 'WarTransferList') {
    for (const name of source.match(/\b(?:Transfer[A-Z][A-Za-z0-9_]*|WarTransferTokenOverrides)\b/g) ?? [])
      if (!componentTypes.includes(name)) componentTypes.push(name);
  }
  // Option types declared by the diagram element itself ship from the components package.
  const diagramElementTypes = new Set(['DiagramPortOptions', 'DiagramTransformOptions']);
  const allDiagramTypes =
    prefix === 'WarDiagram'
      ? [
          ...new Set(source.match(/\bDiagram[A-Z][A-Za-z0-9_]*\b/g) ?? []),
        ].sort()
      : [];
  const diagramTypes = allDiagramTypes.filter((n) => !diagramElementTypes.has(n));
  componentTypes.push(...allDiagramTypes.filter((n) => diagramElementTypes.has(n)));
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
  // WarMultiSelect public types are named MultiSelect* / Ms* and ship from the components package.
  if (prefix === 'WarMultiSelect') {
    for (const name of source.match(/\b(?:MultiSelect|Ms)[A-Z][A-Za-z0-9_]*\b/g) ?? [])
      if (!componentTypes.includes(name)) componentTypes.push(name);
  }
  // WarDateTimePicker day-annotation types are named WarDay* / WarHeatmap* and ship from the components package.
  if (prefix === 'WarDateTimePicker') {
    for (const name of source.match(/\bWar(?:Day|Heatmap)[A-Z][A-Za-z0-9_]*\b/g) ?? [])
      if (!componentTypes.includes(name)) componentTypes.push(name);
  }
  // WarAutocomplete and WarComboBox public types are named AutoComplete* and ship from the components package.
  if (prefix === 'WarAutocomplete' || prefix === 'WarComboBox') {
    for (const name of source.match(/\bAutoComplete[A-Z][A-Za-z0-9_]*\b/g) ?? [])
      if (!componentTypes.includes(name)) componentTypes.push(name);
  }
  // WarCascadingSelect public types are named Cascading* and ship from the components package.
  if (prefix === 'WarCascadingSelect') {
    for (const name of source.match(/\bCascading[A-Z][A-Za-z0-9_]*\b/g) ?? [])
      if (!componentTypes.includes(name)) componentTypes.push(name);
  }
  componentTypes.sort();
  // Autocomplete-family elements take their data-source types from the core package.
  const listboxTypes =
    prefix === 'WarAutocomplete' || prefix === 'WarComboBox'
      ? [
          'AdapterHooks',
          'AsyncMessages',
          'DataAdapter',
          'LruCacheOptions',
          'OptionItem',
          'Page',
          'SectionProvider',
        ].filter((name) => new RegExp(`\\b${name}\\b`).test(source))
      : [];
  const dockTypes =
    prefix === 'WarDockManager'
      ? [...new Set(source.match(/\bDock[A-Z][A-Za-z0-9_]*\b/g) ?? [])].sort()
      : [];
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

interface Field {
  name: string;
  kind: string;
  type?: { text: string };
  attribute?: string;
  default?: string;
  static?: boolean;
  privacy?: string;
  readonly?: boolean;
}

interface Declaration {
  name: string;
  tagName?: string;
  members?: Field[];
  attributes?: { name: string; fieldName?: string }[];
  events?: { name: string; type?: { text: string } }[];
  slots?: { name: string }[];
  waruiFormAssociated?: boolean;
}

export interface Manifest {
  modules: { path?: string; declarations?: Declaration[] }[];
}

function upperCamel(name: string): string {
  return name.replace(/(?:^|-)([a-z])/g, (_all, letter: string) =>
    letter.toUpperCase(),
  );
}

/** Takes the public, writable API of each element from the CEM analyzer. */
export function readElements(manifest: Manifest): ElementModel[] {
  return manifest.modules.flatMap((module) =>
    (module.declarations ?? []).flatMap((declaration) => {
      const tag = declaration.tagName;
      if (!tag) return [];
      const fields = declaration.members ?? [];
      const formAssociated =
        declaration.waruiFormAssociated === true ||
        fields.some(
          (field) =>
            field.name === 'formAssociated' &&
            field.static &&
            field.default === 'true',
        );
      const properties = fields
        .filter(
          (field) =>
            field.kind === 'field' &&
            !field.static &&
            !field.readonly &&
            field.privacy !== 'private' &&
            field.privacy !== 'protected' &&
            /^[A-Za-z][\w]*$/.test(field.name),
        )
        .map((field) => ({
          name: field.name,
          type: expandAliases(field.type?.text ?? 'unknown'),
          attribute:
            field.attribute ??
            declaration.attributes?.find(
              (attribute) =>
                (attribute.fieldName ?? attribute.name) === field.name,
            )?.name,
        }));
      if (
        formAssociated &&
        !properties.some((field) => field.name === 'value')
      ) {
        properties.push({
          name: 'value',
          type: 'string',
          attribute: undefined,
        });
      }
      return [
        {
          name: upperCamel(tag),
          tag,
          ...(twoWayModels[tag] ? { model: twoWayModels[tag] } : {}),
          ...(module.path?.startsWith('src/components/')
            ? {
                registration: `@warlockcode/warui/${registrationOverrides[tag] ?? module.path.slice(4).replace(/\.ts$/, '')}`,
              }
            : {}),
          ...(tag === 'war-empty-state'
            ? {
                nativeModule:
                  '@warlockcode/warui/components/empty-state/war-empty-state',
                eventMap: 'WarEmptyStateEventMap',
              }
            : {}),
          properties,
          slots: (declaration.slots ?? []).map((slot) => slot.name),
          events: (declaration.events ?? [])
            .filter((event) => event.name.startsWith('war-'))
            // An element that declares its own `on<Event>` callback property already calls it; a second event listener would clash.
            .filter(
              (event) =>
                !properties.some(
                  (property) =>
                    property.name === `on${upperCamel(event.name.slice(4))}`,
                ),
            )
            .map((event) => ({
              name: event.name,
              callback: `on${upperCamel(event.name.slice(4))}`,
              type: expandAliases(event.type?.text ?? 'CustomEvent<unknown>'),
            })),
          formAssociated,
        },
      ];
    }),
  );
}

export function nativeTypeImport(element: ElementModel): string {
  if (!element.nativeModule) return '';
  return `import type { ${element.name} as NativeElement${element.eventMap ? `, ${element.eventMap}` : ''} } from ${JSON.stringify(element.nativeModule)};\n`;
}
