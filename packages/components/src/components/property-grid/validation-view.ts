/** Draws what the engine says on the rows of the grid: messages and ARIA. */
import { isPendingPath } from './validation-async.js';
import { getBlocking, getVisible, type Engine } from './validation-engine.js';
import { getRows, getRules, getObject, isRequiredNow, type Item } from './validation-run.js';
import { computeLength } from './validation-rules.js';
import { getRegion } from './binding.js';
import { getWords } from './validation-text.js';
import type { PropertyRow } from './property-row.js';
import type { WarPropertyValidation } from './validation-rule-types.js';

export interface View {
  readonly engine: Engine;
  /** Makes the ids of two grids differ. */
  readonly prefix: string;
  /** Rows that show all their messages. */
  readonly expanded: Set<string>;
  readonly required: Map<string, boolean>;
  readonly levels: Map<string, number>;
}

const ICONS = { error: '✖', warning: '▲', info: 'ℹ' } as const;

/** An id that stays the same for a path in one grid. */
export const getMessageId = (view: Pick<View, 'prefix'>, path: string): string =>
  `${view.prefix}-${[...path].map((c) => (/[\w-]/.test(c) ? c : `_${c.codePointAt(0)!.toString(16)}_`)).join('')}`;

/** An element marked as part of validation. */
export function createNode(tag: string, name: string, text = ''): HTMLElement {
  const node = document.createElement(tag);
  if (name) node.dataset['validation'] = name;
  if (text) node.textContent = text;
  return node;
}

/** One result with its icon and its severity in words. */
export function createMessage(view: View, item: Item, id: string): HTMLElement {
  const { engine } = view;
  const node = createNode('div', 'message');
  node.id = id;
  node.setAttribute('part', `message ${item.severity}`);
  node.dataset['severity'] = item.severity;
  if (engine.options.showErrorIcon !== false) {
    const icon = createNode('span', '', engine.options.severityIcons?.[item.severity] ?? ICONS[item.severity]);
    icon.className = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    node.append(icon);
  }
  const severity = `Severity${item.severity[0]!.toUpperCase()}${item.severity.slice(1)}`;
  const spoken = createNode('span', '', `${getWords(engine.run.source, severity)} `);
  spoken.className = 'hidden';
  node.append(spoken, createNode('span', 'text', item.text()));
  return node;
}

/** One message per rule and words. */
function getUnique(items: readonly Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.ruleId === 'custom' ? `${item.ruleId}${item.text()}` : `${item.source}${item.ruleId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Puts `mine` in an id list and keeps what others wrote there. */
function applyIds(view: View, editor: Element, name: string, mine: readonly string[], drop: string): void {
  const others = (editor.getAttribute(name) ?? '')
    .split(' ')
    .filter((id) => id && id !== drop && !id.startsWith(`${view.prefix}-`));
  const ids = [...others, ...mine].join(' ');
  if (ids) editor.setAttribute(name, ids);
  else editor.removeAttribute(name);
}

function applyEditorState(view: View, row: PropertyRow, element: HTMLElement, items: readonly Item[], ids: readonly string[], extra: readonly string[]): void {
  const editor = element.querySelector('[part="value"] [part="editor"]');
  if (!editor) return;
  const strategy = view.engine.options.ariaErrorStrategy ?? 'both';
  const own = element.querySelector<HTMLElement>('[part="error"][id]:not([data-validation])');
  const drop = ids.length && own ? own.id : '';
  applyIds(view, editor, 'aria-describedby', [...(strategy === 'errormessage' ? [] : ids), ...extra], drop);
  const errors = ids.filter((_, index) => items[index]?.severity === 'error');
  applyIds(view, editor, 'aria-errormessage', strategy === 'describedby' ? [] : errors, drop);
  const isInvalid = errors.length > 0 || (!ids.length && Boolean(row.message));
  editor.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
}

function createContainer(view: View, path: string, row: PropertyRow, items: readonly Item[]): HTMLElement {
  const { options } = view.engine;
  const box = createNode('div', 'messages');
  box.id = getMessageId(view, path);
  box.setAttribute('part', 'messages');
  box.dataset['placement'] = row.descriptor.messagePlacement ?? options.messagePlacement ?? 'below';
  if (options.compact) box.dataset['compact'] = '';
  if (options.locale) {
    box.lang = options.locale;
    box.dir = 'auto';
  }
  const max = view.expanded.has(path) ? Infinity : (options.maxMessagesPerProperty ?? Infinity);
  items.slice(0, max).forEach((item, index) => box.append(createMessage(view, item, `${box.id}-${index}`)));
  if (items.length > max) {
    const more = createNode('button', 'more', getWords(view.engine.run.source, 'Others', { count: items.length - max }));
    more.setAttribute('type', 'button');
    more.onclick = () => {
      view.expanded.add(path);
      view.engine.redraw();
    };
    box.append(more);
  }
  return box;
}

/** Replaces the messages only when they differ, so that focus stays in them. */
function applyMessages(view: View, path: string, row: PropertyRow, element: HTMLElement, items: readonly Item[]): string[] {
  const cell = element.querySelector<HTMLElement>('[part="value"]');
  if (!cell) return [];
  const old = cell.querySelector<HTMLElement>(':scope [data-validation="messages"]');
  const own = cell.querySelector<HTMLElement>('[part="error"]:not([data-validation])');
  const next = items.length ? createContainer(view, path, row, items) : undefined;
  if (own) own.style.display = next ? 'none' : '';
  if (old && next && old.outerHTML === next.outerHTML) return getIds(old);
  old?.remove();
  cell.querySelector('[data-validation="tip"]')?.remove();
  if (!next) return [];
  const isInline = next.dataset['placement'] === 'inline-right';
  (isInline ? cell.querySelector('.line')! : cell).append(next);
  if (next.dataset['placement'] === 'tooltip-only') {
    const tip = createNode('button', 'tip', ICONS[items[0]!.severity]);
    tip.setAttribute('type', 'button');
    tip.setAttribute('aria-label', items.map((item) => item.text()).join(' '));
    tip.setAttribute('aria-describedby', getIds(next).join(' '));
    cell.querySelector('.line')!.append(tip);
  }
  return getIds(next);
}

const getIds = (box: HTMLElement): string[] =>
  [...box.querySelectorAll('[data-validation="message"]')].map((node) => node.id);

/** The mark and the words of a field that has to be filled. */
function applyRequired(view: View, path: string, row: PropertyRow, element: HTMLElement, rules?: WarPropertyValidation): void {
  const name = element.querySelector<HTMLElement>('[part="name"]');
  if (!name || !rules) return;
  const isNeeded = isRequiredNow(rules, getObject(view.engine.core));
  name.querySelectorAll('[data-validation="required"]').forEach((node) => node.remove());
  const style = view.engine.options.requiredIndicator ?? 'asterisk';
  const mark = name.querySelector<HTMLElement>('.required');
  if (mark) mark.style.display = style === 'asterisk' ? '' : 'none';
  element.querySelector('[part="value"] [part="editor"]')?.setAttribute('aria-required', String(isNeeded));
  const was = view.required.get(path);
  view.required.set(path, isNeeded);
  if (view.engine.options.announceRequired && isNeeded && was === false)
    getRegion(view.engine.core.grid).announce(getWords(view.engine.run.source, 'NowRequired', { label: row.label }));
  if (!isNeeded || (row.descriptor.required && style !== 'text')) return;
  const word = getWords(view.engine.run.source, 'RequiredMark');
  if (style !== 'none') {
    const shown = createNode('span', 'required', style === 'text' ? ` (${word})` : ' *');
    shown.setAttribute('aria-hidden', 'true');
    name.append(shown);
  }
  if (row.descriptor.required) return;
  const spoken = createNode('span', 'required', word);
  spoken.className = 'hidden';
  name.append(spoken);
}

/** The counter of a text; the reader hears it only near the limit. */
function applyCounter(view: View, path: string, row: PropertyRow, element: HTMLElement, rules?: WarPropertyValidation): string[] {
  const cell = element.querySelector<HTMLElement>('[part="value"]');
  const max = rules?.maxLength;
  if (!cell || !row.descriptor.showLengthCounter || max === undefined) return [];
  const editor = cell.querySelector<HTMLInputElement>('input[part="editor"]');
  const length = computeLength(editor?.type === 'text' ? editor.value : row.value, rules!.lengthMode) ?? 0;
  let counter = cell.querySelector<HTMLElement>('[data-validation="counter"]');
  if (!counter) cell.append((counter = createNode('div', 'counter')));
  counter.id = `${getMessageId(view, path)}-count`;
  counter.setAttribute('part', 'counter');
  counter.textContent = `${length}/${max}`;
  const level = length >= max ? 2 : length >= max * 0.9 ? 1 : 0;
  if (level && level !== view.levels.get(path)) getRegion(view.engine.core.grid).announce(`${row.label}: ${length}/${max}`);
  view.levels.set(path, level);
  return [counter.id];
}

function applyBusy(view: View, path: string, element: HTMLElement): void {
  const cell = element.querySelector<HTMLElement>('[part="value"]');
  const editor = cell?.querySelector('[part="editor"]');
  const old = cell?.querySelector('[data-validation="pending"]');
  if (!isPendingPath(view.engine.checks, path)) {
    old?.remove();
    editor?.removeAttribute('aria-busy');
    return;
  }
  editor?.setAttribute('aria-busy', 'true');
  if (old || !cell) return;
  const words = getWords(view.engine.run.source, 'Checking');
  cell.append(createNode('div', 'pending', words));
  // Said only when the check takes long.
  setTimeout(() => {
    if (isPendingPath(view.engine.checks, path)) getRegion(view.engine.core.grid).announce(words);
  }, 1000);
}

/** The number of blocking errors inside a closed or open parent. */
function applyBadge(view: View, element: HTMLElement, holder: HTMLElement | null, count: number): void {
  const bubbling = view.engine.options.errorBubbling ?? 'badge';
  holder?.querySelector(':scope > [data-validation="badge"]')?.remove();
  element.toggleAttribute('data-invalid-children', count > 0);
  if (!count || bubbling === 'none' || !holder) return;
  const words = getWords(view.engine.run.source, 'ChildErrors', { count });
  const badge = createNode('span', 'badge', bubbling === 'icon' ? ICONS.error : words);
  if (bubbling === 'icon') badge.setAttribute('aria-label', words);
  holder.append(badge);
}

function applyRow(view: View, row: PropertyRow, element: HTMLElement, all: readonly Item[], rows: readonly PropertyRow[]): void {
  const path = view.engine.core.format(row.path);
  const rules = getRules(row, rows);
  const isOwn = Boolean(rules) || view.engine.options.validationTrigger !== undefined;
  const items = getUnique(
    all.filter((item) => item.path === path && (isOwn || item.ruleId !== 'constraint')),
  );
  applyRequired(view, path, row, element, rules);
  const ids = applyMessages(view, path, row, element, items);
  const counter = applyCounter(view, path, row, element, rules);
  applyEditorState(view, row, element, items, ids, counter);
  applyBusy(view, path, element);
  const worst = items[0]?.severity;
  if (worst && worst !== 'info') element.dataset['severity'] = worst;
  else delete element.dataset['severity'];
}

/** Errors below a path, for the badge of its row. */
const computeBelow = (items: readonly Item[], path: string, blocking: readonly string[]): number =>
  items.filter(
    (item) => blocking.includes(item.severity) && (item.path.startsWith(`${path}.`) || item.path.startsWith(`${path}[`)),
  ).length;

/** Every mounted row, with its category header. */
export function renderValidation(view: View): void {
  const { engine } = view;
  const visible = getVisible(engine);
  const rows = getRows(engine.core);
  const blocking = getBlocking(engine);
  const categories = new Map<string, number>();
  let category = '';
  for (const row of engine.core.rows()) {
    if (row.kind === 'category') category = row.id;
    if (row.kind !== 'property') continue;
    const path = engine.core.format(row.path);
    const errors = visible.filter((item) => item.path === path && blocking.includes(item.severity)).length;
    if (category) categories.set(category, (categories.get(category) ?? 0) + errors);
    const element = engine.core.element(row.id);
    if (!element) continue;
    applyRow(view, row, element, visible, rows);
    if (row.expandable)
      applyBadge(view, element, element.querySelector('[part="name"]'), computeBelow(visible, path, blocking));
  }
  for (const [id, count] of categories) {
    const element = engine.core.element(id);
    if (element) applyBadge(view, element, element.querySelector('[role="gridcell"]'), count);
  }
}
