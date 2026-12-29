/** The messages of one row and how its editor points at them. */
import { type Engine } from './validation-engine.js';
import { type Item } from './validation-answers.js';
import { getWords } from './validation-text.js';
import type { PropertyRow } from './property-row.js';

export interface View {
  readonly engine: Engine;
  /** Makes the ids of two grids differ. */
  readonly prefix: string;
  /** Rows that show all their messages. */
  readonly expanded: Set<string>;
  readonly required: Map<string, boolean>;
  readonly levels: Map<string, number>;
}

export const ICONS = { error: '✖', warning: '▲', info: 'ℹ' } as const;

/** An id that stays the same for a path in one grid. */
export const getMessageId = (
  view: Pick<View, 'prefix'>,
  path: string,
): string =>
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
    const icon = createNode(
      'span',
      '',
      engine.options.severityIcons?.[item.severity] ?? ICONS[item.severity],
    );
    icon.className = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    node.append(icon);
  }
  const severity = `Severity${item.severity[0]!.toUpperCase()}${item.severity.slice(1)}`;
  const spoken = createNode(
    'span',
    '',
    `${getWords(engine.run.source, severity)} `,
  );
  spoken.className = 'hidden';
  node.append(spoken, createNode('span', 'text', item.text()));
  return node;
}

/** One message per rule and words. */
export function getUnique(items: readonly Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key =
      item.ruleId === 'custom'
        ? `${item.ruleId}${item.text()}`
        : `${item.source}${item.ruleId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Puts `mine` in an id list and keeps what others wrote there. */
function applyIds(
  view: View,
  editor: Element,
  name: string,
  mine: readonly string[],
  drop: string,
): void {
  const others = (editor.getAttribute(name) ?? '')
    .split(' ')
    .filter((id) => id && id !== drop && !id.startsWith(`${view.prefix}-`));
  const ids = [...others, ...mine].join(' ');
  if (ids) editor.setAttribute(name, ids);
  else editor.removeAttribute(name);
}

/** Links the editor to its messages. */
export function applyEditorState(
  view: View,
  row: PropertyRow,
  element: HTMLElement,
  items: readonly Item[],
  ids: readonly string[],
  extra: readonly string[],
): void {
  const editor = element.querySelector('[part="value"] [part="editor"]');
  if (!editor) return;
  const strategy = view.engine.options.ariaErrorStrategy ?? 'both';
  const own = element.querySelector<HTMLElement>(
    '[part="error"][id]:not([data-validation])',
  );
  const drop = ids.length && own ? own.id : '';
  applyIds(
    view,
    editor,
    'aria-describedby',
    [...(strategy === 'errormessage' ? [] : ids), ...extra],
    drop,
  );
  const errors = ids.filter((_, index) => items[index]?.severity === 'error');
  applyIds(
    view,
    editor,
    'aria-errormessage',
    strategy === 'describedby' ? [] : errors,
    drop,
  );
  const isInvalid = errors.length > 0 || (!ids.length && Boolean(row.message));
  editor.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
}

function createContainer(
  view: View,
  path: string,
  row: PropertyRow,
  items: readonly Item[],
): HTMLElement {
  const { options } = view.engine;
  const box = createNode('div', 'messages');
  box.id = getMessageId(view, path);
  box.setAttribute('part', 'messages');
  box.dataset['placement'] =
    row.descriptor.messagePlacement ?? options.messagePlacement ?? 'below';
  if (options.compact) box.dataset['compact'] = '';
  if (options.locale) {
    box.lang = options.locale;
    box.dir = 'auto';
  }
  const max = view.expanded.has(path)
    ? Infinity
    : (options.maxMessagesPerProperty ?? Infinity);
  items
    .slice(0, max)
    .forEach((item, index) =>
      box.append(createMessage(view, item, `${box.id}-${index}`)),
    );
  if (items.length > max) {
    const more = createNode(
      'button',
      'more',
      getWords(view.engine.run.source, 'Others', { count: items.length - max }),
    );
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
export function applyMessages(
  view: View,
  path: string,
  row: PropertyRow,
  element: HTMLElement,
  items: readonly Item[],
): string[] {
  const cell = element.querySelector<HTMLElement>('[part="value"]');
  if (!cell) return [];
  const old = cell.querySelector<HTMLElement>(
    ':scope [data-validation="messages"]',
  );
  const own = cell.querySelector<HTMLElement>(
    '[part="error"]:not([data-validation])',
  );
  const next = items.length
    ? createContainer(view, path, row, items)
    : undefined;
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
  [...box.querySelectorAll('[data-validation="message"]')].map(
    (node) => node.id,
  );
