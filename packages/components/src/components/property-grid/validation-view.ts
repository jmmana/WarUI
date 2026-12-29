/** Draws what the engine says on the rows of the grid: messages and ARIA. */
import { isPendingPath } from './validation-async.js';
import { getBlocking, getVisible } from './validation-engine.js';
import { getRows, getObject, type Item } from './validation-answers.js';
import { getRules, isRequiredNow } from './validation-run.js';
import { computeLength } from './validation-rules.js';
import { getWords } from './validation-text.js';
import { type WarPropertyValidation } from './validation-rule-types.js';
import {
  type View,
  ICONS,
  getMessageId,
  createNode,
  getUnique,
  applyEditorState,
  applyMessages,
} from './validation-message-view.js';
import { getRegion } from './binding.js';
import type { PropertyRow } from './property-row.js';

/** The mark and the words of a field that has to be filled. */
function applyRequired(
  view: View,
  path: string,
  row: PropertyRow,
  element: HTMLElement,
  rules?: WarPropertyValidation,
): void {
  const name = element.querySelector<HTMLElement>('[part="name"]');
  if (!name || !rules) return;
  const isNeeded = isRequiredNow(rules, getObject(view.engine.core));
  name
    .querySelectorAll('[data-validation="required"]')
    .forEach((node) => node.remove());
  const style = view.engine.options.requiredIndicator ?? 'asterisk';
  const mark = name.querySelector<HTMLElement>('.required');
  if (mark) mark.style.display = style === 'asterisk' ? '' : 'none';
  element
    .querySelector('[part="value"] [part="editor"]')
    ?.setAttribute('aria-required', String(isNeeded));
  const was = view.required.get(path);
  view.required.set(path, isNeeded);
  if (view.engine.options.announceRequired && isNeeded && was === false)
    getRegion(view.engine.core.grid).announce(
      getWords(view.engine.run.source, 'NowRequired', { label: row.label }),
    );
  if (!isNeeded || (row.descriptor.required && style !== 'text')) return;
  const word = getWords(view.engine.run.source, 'RequiredMark');
  if (style !== 'none') {
    const shown = createNode(
      'span',
      'required',
      style === 'text' ? ` (${word})` : ' *',
    );
    shown.setAttribute('aria-hidden', 'true');
    name.append(shown);
  }
  if (row.descriptor.required) return;
  const spoken = createNode('span', 'required', word);
  spoken.className = 'hidden';
  name.append(spoken);
}

/** The counter of a text; the reader hears it only near the limit. */
function applyCounter(
  view: View,
  path: string,
  row: PropertyRow,
  element: HTMLElement,
  rules?: WarPropertyValidation,
): string[] {
  const cell = element.querySelector<HTMLElement>('[part="value"]');
  const max = rules?.maxLength;
  if (!cell || !row.descriptor.showLengthCounter || max === undefined)
    return [];
  const editor = cell.querySelector<HTMLInputElement>('input[part="editor"]');
  const length =
    computeLength(
      editor?.type === 'text' ? editor.value : row.value,
      rules!.lengthMode,
    ) ?? 0;
  let counter = cell.querySelector<HTMLElement>('[data-validation="counter"]');
  if (!counter) cell.append((counter = createNode('div', 'counter')));
  counter.id = `${getMessageId(view, path)}-count`;
  counter.setAttribute('part', 'counter');
  counter.textContent = `${length}/${max}`;
  const level = length >= max ? 2 : length >= max * 0.9 ? 1 : 0;
  if (level && level !== view.levels.get(path))
    getRegion(view.engine.core.grid).announce(`${row.label}: ${length}/${max}`);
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
    if (isPendingPath(view.engine.checks, path))
      getRegion(view.engine.core.grid).announce(words);
  }, 1000);
}

/** The number of blocking errors inside a closed or open parent. */
function applyBadge(
  view: View,
  element: HTMLElement,
  holder: HTMLElement | null,
  count: number,
): void {
  const bubbling = view.engine.options.errorBubbling ?? 'badge';
  holder?.querySelector(':scope > [data-validation="badge"]')?.remove();
  element.toggleAttribute('data-invalid-children', count > 0);
  if (!count || bubbling === 'none' || !holder) return;
  const words = getWords(view.engine.run.source, 'ChildErrors', { count });
  const badge = createNode(
    'span',
    'badge',
    bubbling === 'icon' ? ICONS.error : words,
  );
  if (bubbling === 'icon') badge.setAttribute('aria-label', words);
  holder.append(badge);
}

/** Tells a number editor the bounds of its rules. */
function applyRange(element: HTMLElement, rules?: WarPropertyValidation): void {
  const editor = element.querySelector('[part="editor"][type="number"]');
  for (const [name, bound] of [
    ['aria-valuemin', rules?.min],
    ['aria-valuemax', rules?.max],
  ] as const)
    if (typeof bound === 'number') editor?.setAttribute(name, String(bound));
}

function applyRow(
  view: View,
  row: PropertyRow,
  element: HTMLElement,
  all: readonly Item[],
  rows: readonly PropertyRow[],
): void {
  const path = view.engine.core.format(row.path);
  const rules = getRules(row, rows);
  const isOwn =
    Boolean(rules) || view.engine.options.validationTrigger !== undefined;
  const items = getUnique(
    all.filter(
      (item) => item.path === path && (isOwn || item.ruleId !== 'constraint'),
    ),
  );
  applyRequired(view, path, row, element, rules);
  const ids = applyMessages(view, path, row, element, items);
  const counter = applyCounter(view, path, row, element, rules);
  applyEditorState(view, row, element, items, ids, counter);
  applyBusy(view, path, element);
  applyRange(element, rules);
  const worst = items[0]?.severity;
  if (worst && worst !== 'info') element.dataset['severity'] = worst;
  else delete element.dataset['severity'];
}

/** Errors below a path, for the badge of its row. */
const computeBelow = (
  items: readonly Item[],
  path: string,
  blocking: readonly string[],
): number =>
  items.filter(
    (item) =>
      blocking.includes(item.severity) &&
      (item.path.startsWith(`${path}.`) || item.path.startsWith(`${path}[`)),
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
    const errors = visible.filter(
      (item) => item.path === path && blocking.includes(item.severity),
    ).length;
    if (category)
      categories.set(category, (categories.get(category) ?? 0) + errors);
    const element = engine.core.element(row.id);
    if (!element) continue;
    applyRow(view, row, element, visible, rows);
    if (row.expandable)
      applyBadge(
        view,
        element,
        element.querySelector('[part="name"]'),
        computeBelow(visible, path, blocking),
      );
  }
  for (const [id, count] of categories) {
    const element = engine.core.element(id);
    if (element)
      applyBadge(
        view,
        element,
        element.querySelector('[role="gridcell"]'),
        count,
      );
  }
}
