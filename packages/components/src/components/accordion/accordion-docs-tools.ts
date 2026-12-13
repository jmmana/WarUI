import type { WarAccordion } from './war-accordion.js';

export type WarAccordionFramework = 'html' | 'react' | 'vue' | 'angular';
export type WarAccordionQuickStartExpanded = 'none' | 'first' | 'last';
export interface WarAccordionQuickStartOptions {
  count?: number;
  expanded?: WarAccordionQuickStartExpanded;
  language?: 'ts' | 'js';
}
export interface WarAccordionQuickStart {
  items: { value: string; header: string; content: string }[];
  defaultValue?: string;
  source: string;
}

const titles = ['Shipping', 'Returns', 'Warranty', 'Payments', 'Privacy', 'Support'];

/** Typed quick start: items, defaultValue and the TypeScript or JavaScript source that produces them. */
export function accordionQuickStart(options: WarAccordionQuickStartOptions = {}): WarAccordionQuickStart {
  const count = Math.min(6, Math.max(1, Math.trunc(options.count ?? 3)));
  const items = titles.slice(0, count).map((header) => ({
    value: header.toLowerCase(),
    header,
    content: `${header} details`,
  }));
  const pick = options.expanded ?? 'first';
  const defaultValue = pick === 'none' ? undefined : items[pick === 'first' ? 0 : count - 1]!.value;
  const ts = (options.language ?? 'ts') === 'ts';
  const lines = [
    "import '@warlockcode/warui';",
    ...(ts ? ["import type { WarAccordion } from '@warlockcode/warui';"] : []),
    '',
    `const accordion = document.querySelector${ts ? '<WarAccordion>' : ''}('war-accordion-list')${ts ? '!' : ''};`,
    `accordion.items = ${JSON.stringify(items, null, 2)};`,
    ...(defaultValue ? [`accordion.defaultValue = '${defaultValue}';`] : []),
  ];
  return { items, defaultValue, source: lines.join('\n') };
}

export function applyQuickStart(accordion: WarAccordion, start: WarAccordionQuickStart): void {
  accordion.items = start.items;
  accordion.defaultValue = start.defaultValue;
}

export interface WarAccordionConfig {
  multiple: boolean;
  collapsible: boolean;
  disabled: boolean;
  headingLevel: number;
  iconPosition: 'start' | 'end';
  animated: boolean;
}
export const WAR_ACCORDION_CONFIG_DEFAULTS: Readonly<WarAccordionConfig> = {
  multiple: false,
  collapsible: true,
  disabled: false,
  headingLevel: 3,
  iconPosition: 'start',
  animated: true,
};

/** Props that differ from the documented defaults. */
export function accordionConfigDiff(config: Partial<WarAccordionConfig>): Partial<WarAccordionConfig> {
  return Object.fromEntries(
    Object.entries(config).filter(([key, value]) => value !== WAR_ACCORDION_CONFIG_DEFAULTS[key as keyof WarAccordionConfig]),
  );
}

/** Applies config to a live accordion; every change keeps state consistent (single mode keeps one value). */
export function applyAccordionConfig(accordion: WarAccordion, config: Partial<WarAccordionConfig>): void {
  const c = { ...WAR_ACCORDION_CONFIG_DEFAULTS, ...config };
  accordion.expandMode = c.multiple ? 'multiple' : 'single';
  accordion.collapsible = c.collapsible;
  accordion.headingLevel = Math.min(6, Math.max(2, c.headingLevel));
  accordion.duration = c.animated ? 200 : 0;
  accordion.disabledItems = c.disabled ? accordion.getItems().map((i) => i.value) : [];
  for (const item of accordion.getItems()) item.iconPosition = c.iconPosition;
}

export interface WarAccordionSourceOptions {
  onlyChanged?: boolean;
  items?: readonly string[];
}
interface Prop { attr: string; prop: string; value: string | boolean }

function sourceProps(config: Partial<WarAccordionConfig>, onlyChanged: boolean): Prop[] {
  const c = { ...WAR_ACCORDION_CONFIG_DEFAULTS, ...config };
  const all: Prop[] = [
    { attr: 'expand-mode', prop: 'expandMode', value: c.multiple ? 'multiple' : 'single' },
    { attr: 'collapsible', prop: 'collapsible', value: c.collapsible },
    { attr: 'heading-level', prop: 'headingLevel', value: String(c.headingLevel) },
    { attr: 'duration', prop: 'duration', value: c.animated ? '200' : '0' },
  ];
  const base = WAR_ACCORDION_CONFIG_DEFAULTS;
  const unchanged = (p: Prop): boolean =>
    (p.prop === 'expandMode' && (p.value === 'multiple') === base.multiple) ||
    (p.prop === 'collapsible' && p.value === base.collapsible) ||
    (p.prop === 'headingLevel' && p.value === String(base.headingLevel)) ||
    (p.prop === 'duration' && (p.value === '200') === base.animated);
  return onlyChanged ? all.filter((p) => !unchanged(p)) : all;
}

/** Source for one framework, regenerated from the live config. */
export function generateAccordionSource(
  framework: WarAccordionFramework,
  config: Partial<WarAccordionConfig> = {},
  { onlyChanged = false, items = ['Shipping', 'Returns', 'Warranty'] }: WarAccordionSourceOptions = {},
): string {
  const props = sourceProps(config, onlyChanged);
  const children = (indent: string, tag: string, open: string, close: string) =>
    items.map((h) => `${indent}<${tag} value="${h.toLowerCase()}" header="${h}">${open}${h} details${close}</${tag}>`).join('\n');
  switch (framework) {
    case 'react': {
      const attrs = props.map((p) => (p.value === true ? p.prop : p.value === false ? `${p.prop}={false}` : `${p.prop}="${p.value}"`));
      return `import { WarAccordionList, WarAccordionItem } from '@warlockcode/warui-react';\n\n<WarAccordionList${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'WarAccordionItem', '', '').replace(/<(\/?)war-accordion-item/g, '<$1WarAccordionItem')}\n</WarAccordionList>`;
    }
    case 'vue': {
      const attrs = props.map((p) => (p.value === true ? p.attr : p.value === false ? `:${p.attr}="false"` : `${p.attr}="${p.value}"`));
      return `<WarAccordionList${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'WarAccordionItem', '', '')}\n</WarAccordionList>`;
    }
    case 'angular': {
      const attrs = props.map((p) => (p.value === true ? p.attr : p.value === false ? `[${p.prop}]="false"` : `${p.attr}="${p.value}"`));
      return `<war-accordion-list-angular${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'war-accordion-item-angular', '', '')}\n</war-accordion-list-angular>`;
    }
    default: {
      const attrs = props.map((p) => (p.value === true ? p.attr : p.value === false ? '' : `${p.attr}="${p.value}"`)).filter(Boolean);
      return `<war-accordion-list${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'war-accordion-item', '', '')}\n</war-accordion-list>`;
    }
  }
}

export type WarAccordionApiSection = 'props' | 'events' | 'methods' | 'slots' | 'cssVars' | 'parts';
export interface WarAccordionApiMember {
  section: WarAccordionApiSection;
  name: string;
  detail: string;
  deprecated?: boolean;
}
const EVENTS = ['before-expand', 'before-collapse', 'item-expand', 'item-collapse', 'expanded-change', 'item-focus', 'focus-change', 'filter-change', 'search-change', 'active-match-change', 'before-reorder', 'item-reorder', 'item-move', 'selection-change', 'section-toggle', 'value-change', 'item-toggle', 'expand-end', 'collapse-end', 'upgrade', 'invalid-reveal', 'bulk-action', 'sticky-change', 'before-print', 'after-print', 'items-change', 'cache-change', 'content-resize'] as const;
const PARTS = ['trigger', 'panel', 'content', 'spinner', 'error', 'retry', 'select', 'drag-handle'] as const;
const CSS_VARS = ['--war-accordion-accent', '--war-accordion-duration', '--war-accordion-easing', '--war-accordion-item-border', '--war-accordion-item-hover', '--war-accordion-item-radius', '--war-accordion-pad-block', '--war-accordion-pad-inline'] as const;
const SLOTS = ['(default)', 'header', 'panel', 'icon'] as const;
const DEPRECATED = new Set<string>();

type Ctor = { elementProperties: Map<PropertyKey, { attribute?: string | boolean; type?: unknown }>; prototype: object };

/** Reference rows built from the element class itself (props, methods) plus the declared events, slots, parts and CSS variables. */
export function buildAccordionApiReference(ctor: Ctor): WarAccordionApiMember[] {
  const props = [...ctor.elementProperties.entries()].filter(([k]) => typeof k === 'string').map(([name, options]) => ({
    section: 'props' as const,
    name: name as string,
    detail: typeof options.attribute === 'string' ? `attribute: ${options.attribute}` : options.attribute === false ? 'property only' : 'attribute: same name',
  }));
  const methods = Object.getOwnPropertyNames(ctor.prototype)
    .filter((n) => !n.startsWith('_') && !n.startsWith('#') && n !== 'constructor' && !['render', 'connectedCallback', 'disconnectedCallback', 'firstUpdated', 'updated', 'willUpdate', 'attributeChangedCallback'].includes(n))
    .filter((n) => typeof Object.getOwnPropertyDescriptor(ctor.prototype, n)?.value === 'function')
    .map((name) => ({ section: 'methods' as const, name, detail: 'method' }));
  return [
    ...props,
    ...EVENTS.map((name) => ({ section: 'events' as const, name: `war-${name}`, detail: 'CustomEvent' })),
    ...methods,
    ...SLOTS.map((name) => ({ section: 'slots' as const, name, detail: 'slot' })),
    ...CSS_VARS.map((name) => ({ section: 'cssVars' as const, name, detail: 'custom property' })),
    ...PARTS.map((name) => ({ section: 'parts' as const, name, detail: '::part()' })),
  ].map((m) => ({ ...m, deprecated: DEPRECATED.has(m.name) || undefined }));
}

export function filterAccordionApi(
  rows: readonly WarAccordionApiMember[],
  { section, query = '', showDeprecated = true }: { section?: WarAccordionApiSection; query?: string; showDeprecated?: boolean } = {},
): WarAccordionApiMember[] {
  const needle = query.trim().toLowerCase();
  return rows.filter((r) => (!section || r.section === section) && (showDeprecated || !r.deprecated) && (!needle || r.name.toLowerCase().includes(needle)));
}

export interface WarAccordionBehaviourNote {
  id: string;
  text: string;
  /** Id of the state-suite case that proves the note. */
  caseId: string;
}
export const accordionBehaviourNotes: readonly WarAccordionBehaviourNote[] = [
  { id: 'single', text: 'In single mode, opening an item closes the previous one.', caseId: 'state-3' },
  { id: 'multiple', text: 'In multiple mode, items open independently.', caseId: 'state-4' },
  { id: 'collapsible', text: 'collapsible=false keeps the last open item open.', caseId: 'state-6' },
  { id: 'controlled', text: 'A controlled value ignores internal toggles until the parent updates it.', caseId: 'state-7' },
  { id: 'value-change', text: 'value-change fires once per user change and never on prop sync.', caseId: 'state-8' },
];
export interface WarAccordionNoteStatus { id: string; text: string; status: 'verified' | 'failing'; error?: string }

/** Runs the scripted interaction behind each note, so a badge reflects a real test run. */
export async function verifyBehaviourNotes(
  suite: readonly import('./accordion-devtools.js').WarAccordionSuiteCase[],
  run: typeof import('./accordion-devtools.js').runAccordionSuite,
  ids?: readonly string[],
  options?: import('./accordion-devtools.js').WarAccordionSuiteOptions,
): Promise<WarAccordionNoteStatus[]> {
  const notes = accordionBehaviourNotes.filter((n) => !ids || ids.includes(n.id));
  const results = await run(suite.filter((c) => notes.some((n) => n.caseId === c.id)), options);
  return notes.map((note) => {
    const hit = results.find((r) => r.id === note.caseId);
    return { id: note.id, text: note.text, status: hit?.pass ? 'verified' : 'failing', error: hit?.error ?? (hit ? undefined : 'no test') };
  });
}

export interface WarAccordionHover {
  name: string;
  type: string;
  doc: string;
  deprecated: boolean;
  optional: boolean;
}

/** Parses JSDoc-annotated member declarations from a `.d.ts` text, the way an editor builds hover cards. */
export function parseDeclarationDocs(dts: string): Record<string, WarAccordionHover> {
  const out: Record<string, WarAccordionHover> = {};
  const member = /\/\*\*([\s\S]*?)\*\/\s*(?:declare\s+|readonly\s+)*([A-Za-z_$][\w$]*)(\?)?\s*:\s*([^;]+);/g;
  for (const m of dts.matchAll(member)) {
    const lines = m[1]!.split('\n').map((l) => l.replace(/^\s*\*\s?/, '').trim()).filter(Boolean);
    const deprecated = lines.some((l) => l.startsWith('@deprecated'));
    out[m[2]!] = {
      name: m[2]!,
      type: m[4]!.trim(),
      doc: lines.filter((l) => !l.startsWith('@')).join(' '),
      deprecated,
      optional: m[3] === '?',
    };
  }
  return out;
}

export const hoverText = (h: WarAccordionHover): string =>
  `(property) ${h.name}${h.optional ? '?' : ''}: ${h.type}\n${h.doc}${h.deprecated ? '\n@deprecated' : ''}`;

export interface WarAccordionLogEntry { order: number; name: string; detail: unknown }
export interface WarAccordionEventLog {
  entries(filter?: string): WarAccordionLogEntry[];
  clear(): void;
  paused: boolean;
  dispose(): void;
}
export const WAR_ACCORDION_LOGGED_EVENTS = ['value-change', 'item-expand', 'item-collapse', 'item-toggle', 'expand-end', 'collapse-end'] as const;

/** Records typed events in firing order; pausing drops events, clearing resets the order. */
export function createAccordionEventLog(accordion: WarAccordion): WarAccordionEventLog {
  const list: WarAccordionLogEntry[] = [];
  let order = 0;
  const log: WarAccordionEventLog = {
    paused: false,
    entries: (filter) => (filter ? list.filter((e) => e.name === filter) : [...list]),
    clear: () => { list.length = 0; order = 0; },
    dispose: () => offs.forEach((off) => off()),
  };
  const offs = WAR_ACCORDION_LOGGED_EVENTS.map((name) =>
    accordion.on(name, (event: CustomEvent) => {
      if (!log.paused) list.push({ order: (order += 1), name, detail: event.detail });
    }),
  );
  return log;
}

export type WarAccordionPlaygroundMethod = 'expand' | 'collapse' | 'toggle' | 'expandAll' | 'collapseAll' | 'focusItem' | 'getExpanded';
export interface WarAccordionMethodCall { snippet: string; returned: unknown }

/** Calls the real method and returns the snippet plus its return value; single mode reports the blocked expandAll. */
export function callAccordionMethod(
  accordion: WarAccordion,
  method: WarAccordionPlaygroundMethod,
  value = '',
): WarAccordionMethodCall {
  switch (method) {
    case 'expand': return { snippet: `accordion.open('${value}')`, returned: accordion.open(value) };
    case 'collapse': return { snippet: `accordion.close('${value}')`, returned: accordion.close(value) };
    case 'toggle': return { snippet: `accordion.toggle('${value}')`, returned: accordion.toggle(value) };
    case 'focusItem': return { snippet: `accordion.focusItem('${value}')`, returned: accordion.focusItem(value) };
    case 'expandAll': return { snippet: 'accordion.expandAll()', returned: accordion.expandAll() };
    case 'collapseAll': return { snippet: 'accordion.collapseAll()', returned: accordion.collapseAll() };
    default: return { snippet: 'accordion.getExpanded()', returned: accordion.getExpanded() };
  }
}

export interface WarAccordionSingleProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string;
}
export interface WarAccordionMultipleProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
}
/** Discriminated by `multiple`: single mode takes a string, multiple mode an array. */
export type WarAccordionProps = WarAccordionSingleProps | WarAccordionMultipleProps;
export interface WarAccordionDiagnostic { code: number; message: string; prop: 'value' | 'defaultValue' }

/** Runtime mirror of the compiler check, used by the docs compiler-diagnostics panel. */
export function diagnoseAccordionProps(props: { multiple?: boolean; value?: unknown; defaultValue?: unknown }): WarAccordionDiagnostic[] {
  const out: WarAccordionDiagnostic[] = [];
  const wantArray = props.multiple === true;
  for (const prop of ['value', 'defaultValue'] as const) {
    const v = props[prop];
    if (v === undefined || v === null) continue;
    if (wantArray && !Array.isArray(v))
      out.push({ code: 2322, prop, message: `Type 'string' is not assignable to type 'string[]'. (${prop} must be an array when multiple is true)` });
    if (!wantArray && Array.isArray(v))
      out.push({ code: 2322, prop, message: `Type 'string[]' is not assignable to type 'string'. (${prop} must be a string when multiple is false)` });
  }
  return out;
}

export interface WarAccordionControlAnalysis {
  mode: 'controlled' | 'uncontrolled';
  warnings: string[];
}
/** Guidance used by the docs: value makes it controlled; mixing or switching modes is reported. */
export function analyzeAccordionControl(input: {
  value?: unknown;
  defaultValue?: unknown;
  hasChangeHandler: boolean;
  previouslyControlled?: boolean;
}): WarAccordionControlAnalysis {
  const controlled = input.value !== undefined;
  const warnings: string[] = [];
  if (controlled && input.defaultValue !== undefined)
    warnings.push('Both value and defaultValue are set: defaultValue is ignored while value is defined.');
  if (controlled && !input.hasChangeHandler)
    warnings.push('Controlled without a value-change handler: the accordion is read-only.');
  if (input.previouslyControlled === true && !controlled)
    warnings.push('Switched from controlled to uncontrolled: keep value defined (use null for none).');
  if (input.previouslyControlled === false && controlled)
    warnings.push('Switched from uncontrolled to controlled: decide on one mode for the lifetime of the component.');
  return { mode: controlled ? 'controlled' : 'uncontrolled', warnings };
}

export type WarAccordionWarningCode =
  | 'duplicate-id'
  | 'missing-header'
  | 'heading-level-range'
  | 'interactive-in-header'
  | 'all-disabled'
  | 'unknown-prop';
export interface WarAccordionWarning { code: WarAccordionWarningCode; message: string; item?: string }
export interface WarAccordionDiagnoseInput {
  items: readonly { value: string; header?: string; disabled?: boolean; headerHtml?: string }[];
  headingLevel?: number;
  props?: readonly string[];
  knownProps?: readonly string[];
}

/** Finds the common misconfigurations; every warning has a stable code and an actionable message. */
export function diagnoseAccordionConfig(input: WarAccordionDiagnoseInput): WarAccordionWarning[] {
  const out: WarAccordionWarning[] = [];
  const seen = new Set<string>();
  for (const item of input.items) {
    if (seen.has(item.value)) out.push({ code: 'duplicate-id', item: item.value, message: `Duplicate item id "${item.value}": ids must be unique.` });
    seen.add(item.value);
    if (!item.header?.trim()) out.push({ code: 'missing-header', item: item.value, message: `Item "${item.value}" has no header text, so its trigger has no accessible name.` });
    if (item.headerHtml && /<(button|a|input|select)\b/i.test(item.headerHtml))
      out.push({ code: 'interactive-in-header', item: item.value, message: `Item "${item.value}" nests an interactive element inside the header; the trigger is already a button.` });
  }
  if (input.headingLevel !== undefined && !(Number.isInteger(input.headingLevel) && input.headingLevel >= 1 && input.headingLevel <= 6))
    out.push({ code: 'heading-level-range', message: `headingLevel ${input.headingLevel} is out of range; use 1 to 6.` });
  if (input.items.length > 0 && input.items.every((i) => i.disabled))
    out.push({ code: 'all-disabled', message: 'Every item is disabled; nothing can be opened.' });
  for (const prop of input.props ?? [])
    if (input.knownProps && !input.knownProps.includes(prop))
      out.push({ code: 'unknown-prop', message: `Unknown prop "${prop}" was passed; check the spelling.` });
  return out;
}

export interface WarWarning extends WarAccordionWarning { level: 'warn' | 'error' }
export interface WarAccordionWarningConfig {
  handler?: (warning: WarWarning) => void;
  silence?: readonly WarAccordionWarningCode[];
  level?: 'warn' | 'error';
  /** When true, warnings are stripped entirely (production builds). */
  production?: boolean;
}
let warningConfig: WarAccordionWarningConfig = {};

export function configureWarAccordionWarnings(config: WarAccordionWarningConfig): void {
  warningConfig = { ...config };
}
export function resetWarAccordionWarnings(): void {
  warningConfig = {};
}

/** Routes warnings through the configured handler; silenced codes and production builds emit nothing. Returns what was emitted. */
export function reportAccordionWarnings(warnings: readonly WarAccordionWarning[]): WarWarning[] {
  if (warningConfig.production) return [];
  const level = warningConfig.level ?? 'warn';
  const emitted: WarWarning[] = [];
  for (const warning of warnings) {
    if (warningConfig.silence?.includes(warning.code)) continue;
    const full: WarWarning = { ...warning, level };
    emitted.push(full);
    if (warningConfig.handler) warningConfig.handler(full);
    else console.warn(`[war-accordion] ${warning.code}: ${warning.message}`);
  }
  return emitted;
}

export type WarAccordionIconStyle = 'chevron' | 'plus-minus' | 'none' | 'custom';
type SlotRenderer = import('./war-accordion-item.js').WarAccordionSlotRenderer;
type SlotContext = import('./war-accordion-item.js').WarAccordionSlotContext;

/** Typed indicator renderer; the glyph sits in the aria-hidden indicator so ARIA never changes. */
export function accordionIndicatorRenderer(
  style: WarAccordionIconStyle,
  custom?: (context: SlotContext) => string,
): SlotRenderer | undefined {
  switch (style) {
    case 'chevron': return ({ expanded }) => (expanded ? '▴' : '▾');
    case 'plus-minus': return ({ expanded }) => (expanded ? '−' : '+');
    case 'custom': return custom ? (context) => custom(context) : undefined;
    default: return () => '';
  }
}

/** Header renderer that reads a typed field from the item data (for example a count). */
export function accordionHeaderRenderer<TItem extends { value: string; header: string }>(
  items: readonly TItem[],
  label: (item: TItem, context: SlotContext) => string,
): SlotRenderer {
  return (context) => {
    const item = items.find((candidate) => candidate.value === context.itemValue);
    return item ? label(item, context) : '';
  };
}

export interface WarAccordionTokenSpec { name: string; kind: 'color' | 'length' | 'time' | 'any'; fallback: string }
/** Tokens the playground edits; values are CSS strings, never hard-coded colours. */
export const WAR_ACCORDION_THEME_TOKENS: readonly WarAccordionTokenSpec[] = [
  { name: '--war-accordion-accent', kind: 'color', fallback: 'var(--war-color-accent)' },
  { name: '--war-accordion-item-hover', kind: 'color', fallback: 'transparent' },
  { name: '--war-accordion-item-border', kind: 'any', fallback: '1px solid var(--war-color-border)' },
  { name: '--war-accordion-item-radius', kind: 'length', fallback: '0' },
  { name: '--war-accordion-pad-block', kind: 'length', fallback: 'var(--war-space-sm)' },
  { name: '--war-accordion-pad-inline', kind: 'length', fallback: 'var(--war-space-md)' },
  { name: '--war-accordion-duration', kind: 'time', fallback: '200ms' },
];
export type WarAccordionThemeValues = Record<string, string>;

/** Returns an error message when the token is unknown or the value has the wrong kind, otherwise undefined. */
export function validateAccordionToken(name: string, value: string): string | undefined {
  const spec = WAR_ACCORDION_THEME_TOKENS.find((t) => t.name === name);
  if (!spec) return `Unknown token ${name}`;
  const v = value.trim();
  if (!v) return `${name} needs a value`;
  if (v.startsWith('var(') || v === 'inherit' || v === 'initial') return undefined;
  if (spec.kind === 'length' && !/^-?\d*\.?\d+(px|rem|em|%|ch|vw|vh)$|^0$/.test(v)) return `${name} expects a length, got "${v}"`;
  if (spec.kind === 'time' && !/^\d*\.?\d+(ms|s)$/.test(v)) return `${name} expects a duration, got "${v}"`;
  return undefined;
}

/** Applies tokens as custom properties on the element; invalid entries are returned, never applied. */
export function applyAccordionTokens(accordion: HTMLElement, tokens: WarAccordionThemeValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const spec of WAR_ACCORDION_THEME_TOKENS) accordion.style.removeProperty(spec.name);
  for (const [name, value] of Object.entries(tokens)) {
    const error = validateAccordionToken(name, value);
    if (error) errors[name] = error;
    else accordion.style.setProperty(name, value);
  }
  return errors;
}

export type WarAccordionTokenFormat = 'css' | 'json' | 'ts';
export interface WarAccordionTokenExportOptions { format: WarAccordionTokenFormat; scope?: string }

/** Serializes valid tokens; the scope is a selector (":root" for global, a class otherwise). */
export function exportAccordionTokens(tokens: WarAccordionThemeValues, { format, scope = ':root' }: WarAccordionTokenExportOptions): string {
  const valid = Object.entries(tokens).filter(([k, v]) => validateAccordionToken(k, v) === undefined).sort(([a], [b]) => a.localeCompare(b));
  if (format === 'json') return JSON.stringify(Object.fromEntries(valid), null, 2);
  if (format === 'ts')
    return `import type { WarAccordionThemeValues } from '@warlockcode/warui';\n\nexport const accordionTheme: WarAccordionThemeValues = ${JSON.stringify(Object.fromEntries(valid), null, 2)};\n`;
  return `${scope} {\n${valid.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;
}

/** Parses exported JSON; rejects unknown or invalid tokens with a readable error and never applies a partial result. */
export function importAccordionTokens(json: string): { tokens: WarAccordionThemeValues; errors: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { tokens: {}, errors: ['Invalid JSON'] };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { tokens: {}, errors: ['Expected an object of tokens'] };
  const tokens: WarAccordionThemeValues = {};
  const errors: string[] = [];
  for (const [name, value] of Object.entries(data)) {
    const error = typeof value === 'string' ? validateAccordionToken(name, value) : `${name} must be a string`;
    if (error) errors.push(error);
    else tokens[name] = value as string;
  }
  return errors.length ? { tokens: {}, errors } : { tokens, errors };
}

export type WarAccordionMigrationScenario = 'single' | 'multiple' | 'initial';
export interface WarAccordionMappingRow { from: string; to: string; note?: string }
export interface WarAccordionMigration { legacy: string; warui: string; mapping: WarAccordionMappingRow[]; diff: string[] }

const sample = ['Shipping', 'Returns', 'Warranty'];

/** Class-based collapse markup (data-toggle style) to WarAccordion for one scenario. */
export function migrateCollapse(scenario: WarAccordionMigrationScenario): WarAccordionMigration {
  const multiple = scenario === 'multiple';
  const legacy = [
    `<div class="accordion"${multiple ? '' : ' data-parent="#faq"'}>`,
    ...sample.map((h, i) => `  <div class="card"><a data-toggle="collapse" href="#c${i}">${h}</a><div id="c${i}" class="collapse${scenario === 'initial' && i === 0 ? ' show' : ''}">${h} details</div></div>`),
    '</div>',
  ];
  const warui = [
    `<war-accordion-list expand-mode="${multiple ? 'multiple' : 'single'}"${scenario === 'initial' ? ' default-value="shipping"' : ''}>`,
    ...sample.map((h) => `  <war-accordion-item value="${h.toLowerCase()}" header="${h}">${h} details</war-accordion-item>`),
    '</war-accordion-list>',
  ];
  const mapping: WarAccordionMappingRow[] = [
    { from: 'data-parent', to: 'expand-mode="single"', note: 'single open is the default' },
    { from: '(no data-parent)', to: 'expand-mode="multiple"' },
    { from: 'class="collapse show"', to: 'default-value="<id>"' },
    { from: 'shown.bs.collapse / hidden.bs.collapse', to: 'war-expand-end / war-collapse-end' },
    { from: 'data-toggle="collapse" link', to: '<war-accordion-item header>', note: 'the trigger is a real button inside a heading' },
  ];
  return { legacy: legacy.join('\n'), warui: warui.join('\n'), mapping, diff: [...legacy.map((l) => `- ${l}`), ...warui.map((l) => `+ ${l}`)] };
}

export type WarAccordionLibraryPattern = 'headless' | 'material';
/** Prop mapping from compound-component libraries; controlled mode swaps the value rows. */
export function accordionLibraryMapping(source: WarAccordionLibraryPattern, controlled: boolean): WarAccordionMappingRow[] {
  const shared: WarAccordionMappingRow[] = [
    { from: source === 'headless' ? '<Accordion.Item value>' : '<Accordion>', to: '<WarAccordionItem value>' },
    { from: source === 'headless' ? '<Accordion.Header>/<Accordion.Trigger>' : '<AccordionSummary>', to: 'WarAccordionItem header (trigger and heading are built in)' },
    { from: source === 'headless' ? '<Accordion.Content>' : '<AccordionDetails>', to: 'panel slot / content' },
    { from: source === 'headless' ? 'type="multiple"' : 'multiple expanded panels', to: 'multiple' },
    { from: source === 'headless' ? 'collapsible' : '(always collapsible)', to: 'collapsible' },
    { from: 'disabled', to: 'disabled' },
  ];
  const value: WarAccordionMappingRow[] = controlled
    ? [{ from: source === 'headless' ? 'value / onValueChange' : 'expanded / onChange', to: 'value + war-value-change', note: 'update value from the handler' }]
    : [{ from: source === 'headless' ? 'defaultValue' : 'defaultExpanded', to: 'defaultValue' }];
  return [...shared, ...value];
}

export interface WarAccordionTranslation {
  config: { expandMode?: 'single' | 'multiple'; collapsible?: boolean; defaultValue?: string | string[]; items?: { value: string; header: string; content: string }[] };
  unmapped: string[];
  errors: string[];
}

/** Translates a legacy options object; unknown options are listed, malformed input yields errors and no config. */
export function translateLegacyAccordionOptions(options: unknown): WarAccordionTranslation {
  if (typeof options !== 'object' || options === null || Array.isArray(options))
    return { config: {}, unmapped: [], errors: ['Options must be an object'] };
  const o = options as Record<string, unknown>;
  const config: WarAccordionTranslation['config'] = {};
  const unmapped: string[] = [];
  const errors: string[] = [];
  for (const [key, value] of Object.entries(o)) {
    switch (key) {
      case 'multiple':
      case 'allowMultiple':
        config.expandMode = value ? 'multiple' : 'single';
        break;
      case 'collapsible':
      case 'allowToggle':
        config.collapsible = Boolean(value);
        break;
      case 'active':
      case 'openIndex': {
        const items = Array.isArray(o.items) ? (o.items as { id?: string; value?: string }[]) : [];
        const pick = (i: unknown) => (typeof i === 'number' ? (items[i]?.id ?? items[i]?.value) : String(i));
        const ids = (Array.isArray(value) ? value : [value]).map(pick).filter((v): v is string => Boolean(v));
        config.defaultValue = Array.isArray(value) ? ids : ids[0];
        break;
      }
      case 'items':
        if (!Array.isArray(value)) errors.push('items must be an array');
        else
          config.items = (value as { id?: string; title?: string; body?: string }[]).map((item, index) => ({
            value: item.id ?? `item-${index}`,
            header: item.title ?? '',
            content: item.body ?? '',
          }));
        break;
      default:
        unmapped.push(key);
    }
  }
  return errors.length ? { config: {}, unmapped, errors } : { config, unmapped, errors };
}

export interface WarAccordionManifest {
  schemaVersion: string;
  modules: { declarations: { name: string; tagName: string; attributes: { name: string; fieldName: string }[]; events: { name: string }[] }[] }[];
}
/** Minimal Custom Elements Manifest generated from the element class. */
export function buildCustomElementsManifest(ctor: Ctor): WarAccordionManifest {
  const attributes = [...ctor.elementProperties.entries()]
    .filter(([key, o]) => typeof key === 'string' && o.attribute !== false)
    .map(([key, o]) => ({ name: typeof o.attribute === 'string' ? o.attribute : (key as string).toLowerCase(), fieldName: key as string }));
  return {
    schemaVersion: '1.0.0',
    modules: [{ declarations: [{ name: 'WarAccordion', tagName: 'war-accordion-list', attributes, events: EVENTS.map((e) => ({ name: `war-${e}` })) }] }],
  };
}

export interface WarAccordionTypeDiagnostic { message: string; token: string; suggestion?: string }

const distance = (a: string, b: string): number => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length]!;
};

/** Type-checks a template snippet against the manifest: unknown attributes and events get a "did you mean" hint. */
export function checkAccordionTemplate(
  framework: WarAccordionFramework,
  template: string,
  manifest: WarAccordionManifest,
): WarAccordionTypeDiagnostic[] {
  const decl = manifest.modules[0]!.declarations[0]!;
  const attrs = new Set(decl.attributes.flatMap((a) => [a.name, a.fieldName]));
  const events = new Set(decl.events.map((e) => e.name));
  const tag = framework === 'react' || framework === 'vue' ? 'WarAccordionList' : framework === 'angular' ? 'war-accordion-list-angular' : 'war-accordion-list';
  const open = new RegExp(`<${tag}\\b([^>]*)>`).exec(template);
  if (!open) return [{ message: `No <${tag}> element found`, token: tag }];
  const out: WarAccordionTypeDiagnostic[] = [];
  const suggest = (token: string, pool: Iterable<string>): string | undefined =>
    [...pool].map((p) => [p, distance(token, p)] as const).sort((a, b) => a[1] - b[1]).find(([, d]) => d <= 2)?.[0];
  for (const m of open[1]!.matchAll(/([@:(\[]?[\w.-]+[)\]]?)(?:=|\s|$)/g)) {
    const raw = m[1]!;
    const event = /^(@|\(|on)/.exec(raw) ? raw.replace(/^[@(]|\)$|^on/g, '').replace(/^war-?/i, '') : undefined;
    if (event !== undefined) {
      const name = `war-${event.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`;
      if (!events.has(name)) out.push({ message: `Unknown event ${raw}`, token: raw, suggestion: suggest(name, events) });
      continue;
    }
    const name = raw.replace(/^[:[]|\]$/g, '');
    if (name && !attrs.has(name) && !['class', 'id', 'style', 'slot', 'aria-label', 'data-testid'].includes(name))
      out.push({ message: `Unknown attribute ${name}`, token: name, suggestion: suggest(name, attrs) });
  }
  return out;
}

export interface WarAccordionTelemetryCounters { network: number; storage: number; beacons: number; cookies: number }
export interface WarAccordionTelemetryMonitor {
  counters(): WarAccordionTelemetryCounters;
  reset(): void;
  stop(): void;
}

/** Counts network requests, storage writes, beacons and cookie writes while it runs; patched APIs are restored on stop. */
export function createTelemetryMonitor(): WarAccordionTelemetryMonitor {
  const c: WarAccordionTelemetryCounters = { network: 0, storage: 0, beacons: 0, cookies: 0 };
  const restore: (() => void)[] = [];
  let stopped = false;
  const g = globalThis as unknown as Record<string, unknown>;
  const wrap = (target: Record<string, unknown> | undefined, key: string, counter: keyof WarAccordionTelemetryCounters): void => {
    const original = target?.[key];
    if (!target || typeof original !== 'function') return;
    target[key] = function (this: unknown, ...args: unknown[]) {
      if (!stopped) c[counter] += 1;
      return (original as (...a: unknown[]) => unknown).apply(this, args);
    };
    restore.push(() => { target[key] = original; });
  };
  wrap(g, 'fetch', 'network');
  wrap((g.XMLHttpRequest as { prototype: Record<string, unknown> } | undefined)?.prototype, 'send', 'network');
  wrap(g.navigator as Record<string, unknown> | undefined, 'sendBeacon', 'beacons');
  const storages = new Set(
    ['localStorage', 'sessionStorage'].map((name) => Object.getPrototypeOf(g[name]) as Record<string, unknown> | null).filter((p): p is Record<string, unknown> => p !== null && p !== Object.prototype),
  );
  for (const proto of storages) wrap(proto, 'setItem', 'storage');
  let descriptor: PropertyDescriptor | undefined;
  for (let o: object | null = typeof document === 'undefined' ? null : document; o && !descriptor; o = Object.getPrototypeOf(o) as object | null)
    descriptor = Object.getOwnPropertyDescriptor(o, 'cookie');
  if (descriptor?.set) {
    /* eslint-disable @typescript-eslint/unbound-method */
    const { set } = descriptor;
    const read = descriptor.get;
    /* eslint-enable @typescript-eslint/unbound-method */
    Object.defineProperty(document, 'cookie', { configurable: true, get: () => read?.call(document) as string, set: (v: string) => { if (!stopped) c.cookies += 1; set.call(document, v); } });
    restore.push(() => { delete (document as unknown as Record<string, unknown>).cookie; });
  }
  return {
    counters: () => ({ ...c }),
    reset: () => { c.network = 0; c.storage = 0; c.beacons = 0; c.cookies = 0; },
    stop: () => {
      stopped = true;
      restore.splice(0).forEach((r) => r());
    },
  };
}

export interface WarAccordionInteraction { type: 'value-change'; value: unknown; at: number }
/** Opt-in local hook: it only calls the function you pass; nothing leaves the page. */
export function attachAccordionInstrumentation(
  accordion: WarAccordion,
  onInteraction: (interaction: WarAccordionInteraction) => void,
): () => void {
  return accordion.on('value-change', (event) => onInteraction({ type: 'value-change', value: event.detail.value, at: Date.now() }));
}

export interface WarAccordionProjectOptions {
  framework: WarAccordionFramework;
  version: string;
  config?: Partial<WarAccordionConfig>;
  theme?: WarAccordionThemeValues;
  includeTest?: boolean;
}
export type WarAccordionProjectFiles = Record<string, string>;

/** Offline example project: source, a manifest pinned to one version, optional theme and behaviour test. */
export function buildExampleProject(options: WarAccordionProjectOptions): WarAccordionProjectFiles {
  const { framework, version, config = {}, theme, includeTest } = options;
  const dependency = { '@warlockcode/warui': version, ...(framework === 'react' ? { '@warlockcode/warui-react': version } : framework === 'vue' ? { '@warlockcode/warui-vue': version } : framework === 'angular' ? { '@warlockcode/warui-angular': version } : {}) };
  const files: WarAccordionProjectFiles = {
    'package.json': JSON.stringify({ name: `war-accordion-${framework}-example`, private: true, type: 'module', dependencies: dependency }, null, 2),
    [framework === 'html' ? 'index.html' : `example.${framework === 'angular' ? 'html' : 'txt'}`]: generateAccordionSource(framework, config),
    'README.md': `# WarAccordion ${framework} example\n\nPinned to @warlockcode/warui ${version}. No network access or telemetry is used.\n`,
  };
  if (theme && Object.keys(theme).length) files['theme.css'] = exportAccordionTokens(theme, { format: 'css' });
  if (includeTest)
    files['accordion.test.ts'] = `import { expect, it } from 'vitest';\nimport '@warlockcode/warui';\n\nit('opens an item', async () => {\n  const el = document.createElement('war-accordion-list');\n  el.items = [{ value: 'a', header: 'A', content: 'x' }];\n  document.body.append(el);\n  await el.updateComplete;\n  el.open('a');\n  expect(el.getExpanded()).toEqual(['a']);\n});\n`;
  return files;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
export const crc32 = (bytes: Uint8Array): number => {
  let c = 0xffffffff;
  for (const b of bytes) c = crcTable[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

/** Store-only zip archive built in the browser; entries are sorted for a reproducible output. */
export function createZip(files: WarAccordionProjectFiles): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => [v & 255, (v >>> 8) & 255];
  const u32 = (v: number) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const name of Object.keys(files).sort()) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(files[name]);
    const crc = crc32(data);
    const head = [0x50, 0x4b, 3, 4, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0)];
    chunks.push(new Uint8Array(head), nameBytes, data);
    central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nameBytes);
    offset += head.length + nameBytes.length + data.length;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const count = Object.keys(files).length;
  const end = new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(count), ...u16(count), ...u32(centralSize), ...u32(offset), ...u16(0)]);
  const parts = [...chunks, ...central, end];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
