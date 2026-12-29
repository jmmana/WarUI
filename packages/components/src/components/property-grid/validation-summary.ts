/** The panel that lists what has to be fixed (F16). */
import { getVisible, type Engine } from './validation-engine.js';
import { focusError, type Navigator } from './validation-navigate.js';
import { getRows, type Item } from './validation-answers.js';
import { createNode } from './validation-message-view.js';
import { getWords } from './validation-text.js';
import type { PropertyRow } from './property-row.js';

export interface Summary {
  readonly nav: Navigator;
  panel?: HTMLElement | undefined;
  isAll: boolean;
}

function getItems(engine: Engine): Item[] {
  const include = engine.options.summary?.includeSeverities ?? [
    'error',
    'warning',
  ];
  const seen = new Set<string>();
  return getVisible(engine).filter((item) => {
    const key = `${item.path} ${item.ruleId} ${item.text()}`;
    if (!include.includes(item.severity) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getGroups(
  engine: Engine,
  items: readonly Item[],
  rows: ReadonlyMap<string, PropertyRow>,
): [string, Item[]][] {
  const by = engine.options.summary?.groupBy ?? 'none';
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    let name = '';
    if (by === 'severity')
      name = getWords(
        engine.run.source,
        `Severity${item.severity[0]!.toUpperCase()}${item.severity.slice(1)}`,
      );
    if (by === 'category') {
      const { descriptor } = rows.get(item.path) ?? {};
      name = descriptor?.categoryText ?? descriptor?.category ?? '';
    }
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups];
}

function createList(
  summary: Summary,
  items: readonly Item[],
  rows: ReadonlyMap<string, PropertyRow>,
): HTMLElement {
  const list = createNode('ul', '');
  for (const item of items) {
    const label = item.path ? rows.get(item.path)?.label || item.path : '';
    const button = createNode(
      'button',
      'item',
      label ? `${label}: ${item.text()}` : item.text(),
    );
    button.setAttribute('type', 'button');
    button.dataset['path'] = item.path;
    button.dataset['severity'] = item.severity;
    button.onclick = () => void focusError(summary.nav, item.path);
    const entry = createNode('li', '');
    entry.append(button);
    list.append(entry);
  }
  return list;
}

function createPanel(summary: Summary, items: readonly Item[]): HTMLElement {
  const { engine } = summary.nav;
  const words = (name: string, values?: Record<string, string | number>) =>
    getWords(engine.run.source, name, values);
  const rows = new Map(
    getRows(engine.core).map((row) => [engine.core.format(row.path), row]),
  );
  const errors = items.filter((item) => item.severity === 'error').length;
  const warnings = items.filter((item) => item.severity === 'warning').length;
  const infos = items.length - errors - warnings;
  const extra = infos ? `, ${words('SeverityInfo')} ${infos}` : '';
  const counts = items.length
    ? `${words('Counts', { errors, warnings })}${extra}`
    : words('NoIssues');
  const panel = createNode('div', 'summary');
  panel.setAttribute('part', 'validation-summary');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', `${words('Summary')}, ${counts}`);
  panel.tabIndex = -1;
  const heading = createNode('h3', 'heading', `${words('Summary')}: ${counts}`);
  heading.tabIndex = -1;
  heading.setAttribute('aria-live', 'polite');
  panel.append(heading);
  const max = summary.isAll
    ? Infinity
    : (engine.options.summary?.maxItems ?? 100);
  for (const [name, group] of getGroups(engine, items.slice(0, max), rows)) {
    if (name) panel.append(createNode('h4', 'group', name));
    panel.append(createList(summary, group, rows));
  }
  if (items.length <= max) return panel;
  const all = createNode(
    'button',
    'all',
    words('ShowAll', { count: items.length }),
  );
  all.setAttribute('type', 'button');
  all.onclick = () => {
    summary.isAll = true;
    engine.redraw();
  };
  panel.append(all);
  return panel;
}

/** Outside the grid, the panel has no styles of its own. */
function applyPlace(engine: Engine, panel: HTMLElement): void {
  const { position = 'top', container } = engine.options.summary!;
  const { grid } = engine.core;
  if (position === 'external') container?.append(panel);
  else if (position === 'side') {
    panel.style.cssText =
      'float:inline-end;inline-size:16rem;margin-inline-start:0.75rem';
    grid.before(panel);
  } else if (position === 'bottom') grid.shadowRoot!.append(panel);
  else grid.shadowRoot!.prepend(panel);
}

/** Keeps the panel and its heading, so that the new counts are announced. */
function applyUpdate(old: HTMLElement, next: HTMLElement): void {
  const [heading, ...list] = [...next.children];
  const kept = old.querySelector('h3')!;
  if (old.innerHTML === next.innerHTML) return;
  old.setAttribute('aria-label', next.getAttribute('aria-label')!);
  if (kept.textContent !== heading!.textContent)
    kept.textContent = heading!.textContent;
  for (const node of [...old.children]) if (node !== kept) node.remove();
  old.append(...list);
}

/** Puts the panel where the options say. */
export function renderSummaryPanel(summary: Summary): void {
  const { engine } = summary.nav;
  const options = engine.options.summary;
  if (!options?.enabled) return;
  const items = getItems(engine);
  const when = options.showWhen ?? 'always';
  const isHidden =
    (when === 'afterSubmit' && !engine.isSubmitted) ||
    (when === 'hasErrors' && !items.length);
  const old = summary.panel;
  const next = isHidden ? undefined : createPanel(summary, items);
  if (next && old?.isConnected) return applyUpdate(old, next);
  old?.remove();
  summary.panel = next;
  if (next) applyPlace(engine, next);
}
