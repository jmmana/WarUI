import type { WarAccordion } from './war-accordion.js';

export type WarAccordionApiSection = 'props' | 'events' | 'methods' | 'slots' | 'cssVars' | 'parts';

export interface WarAccordionApiMember {
  section: WarAccordionApiSection;
  name: string;
  detail: string;
  deprecated?: boolean;
}

export const EVENTS = ['before-expand', 'before-collapse', 'item-expand', 'item-collapse', 'expanded-change', 'item-focus', 'focus-change', 'filter-change', 'search-change', 'active-match-change', 'before-reorder', 'item-reorder', 'item-move', 'selection-change', 'section-toggle', 'value-change', 'item-toggle', 'expand-end', 'collapse-end', 'upgrade', 'invalid-reveal', 'bulk-action', 'sticky-change', 'before-print', 'after-print', 'items-change', 'cache-change', 'content-resize'] as const;

const PARTS = ['trigger', 'panel', 'content', 'spinner', 'error', 'retry', 'select', 'drag-handle'] as const;

const CSS_VARS = ['--war-accordion-accent', '--war-accordion-duration', '--war-accordion-easing', '--war-accordion-item-border', '--war-accordion-item-hover', '--war-accordion-item-radius', '--war-accordion-pad-block', '--war-accordion-pad-inline'] as const;

const SLOTS = ['(default)', 'header', 'panel', 'icon'] as const;

const DEPRECATED = new Set<string>();


const PUBLIC_METHODS = [
  'getMissingMessages',
  'resolveMessage',
  'formatCount',
  'getWritingMode',
  'toggleSection',
  'getSelectedItems',
  'selectSection',
  'deselectSection',
  'selectAll',
  'selectItem',
  'deselectItem',
  'clearSelection',
  'reportInvalid',
  'reorderItem',
  'moveItem',
  'moveToSection',
  'scrollToItem',
  'emit',
  'getCachedIds',
  'evict',
  'clearCache',
  'prefetch',
  'remeasure',
  'getItems',
  'isEmpty',
  'isExpanded',
  'getExpanded',
  'open',
  'close',
  'expand',
  'collapse',
  'toggle',
  'expandAll',
  'collapseAll',
  'getState',
  'setState',
  'refresh',
  'on',
  'off',
  'once',
  'focusItem',
  'move',
  'toJSON',
  'queue',
  'flush',
  'print',
  'setSearchQuery',
  'clearSearch',
  'refreshFilter',
  'nextMatch',
  'prevMatch',
];
export type Ctor = { elementProperties: Map<PropertyKey, { attribute?: string | boolean; type?: unknown }>; prototype: object };


/** Reference rows built from the element class itself (props, methods) plus the declared events, slots, parts and CSS variables. */
export function createAccordionApiReference(ctor: Ctor): WarAccordionApiMember[] {
  const props = [...ctor.elementProperties.entries()].filter(([k]) => typeof k === 'string').map(([name, options]) => ({
    section: 'props' as const,
    name: name as string,
    detail: typeof options.attribute === 'string' ? `attribute: ${options.attribute}` : options.attribute === false ? 'property only' : 'attribute: same name',
  }));
  // Listed by name: the class methods are spread over its base classes, next to protected ones.
  const methods = PUBLIC_METHODS.filter(
    (name) => name in ctor.prototype,
  ).map((name) => ({ section: 'methods' as const, name, detail: 'method' }));
  return [
    ...props,
    ...EVENTS.map((name) => ({ section: 'events' as const, name: `war-${name}`, detail: 'CustomEvent' })),
    ...methods,
    ...SLOTS.map((name) => ({ section: 'slots' as const, name, detail: 'slot' })),
    ...CSS_VARS.map((name) => ({ section: 'cssVars' as const, name, detail: 'custom property' })),
    ...PARTS.map((name) => ({ section: 'parts' as const, name, detail: '::part()' })),
  ].map((m) => ({ ...m, deprecated: DEPRECATED.has(m.name) || undefined }));
}


/** Runs get filter accordion api. */
export function getFilterAccordionApi(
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
export async function getVerifyBehaviourNotes(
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


/** Runs get hover text. */
export const getHoverText = (h: WarAccordionHover): string =>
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
export { createAccordionApiReference as buildAccordionApiReference };
export { getFilterAccordionApi as filterAccordionApi };
export { getVerifyBehaviourNotes as verifyBehaviourNotes };
export { getHoverText as hoverText };
