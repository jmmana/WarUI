/** Draws the generated data-view reference (DATA-A14-F03). */
import type { ReferenceEntry } from './data-view-reference/build.js';

export const VERSIONS = ['2.0.0', '2.1.0-rc.1', 'next'];
export const GROUPS = {
  option: 'Options',
  event: 'Events',
  method: 'Methods',
  part: 'Parts',
  slot: 'Slots',
} as const;
/** Longer types are folded. */
const LONG = 120;

export interface ReferenceQuery {
  filter: string;
  category: string;
  deprecated: boolean;
  version: string;
}

/** Name and description, ignoring case; a version shows what existed by then. */
export function filterEntries(
  entries: readonly ReferenceEntry[],
  query: ReferenceQuery,
): ReferenceEntry[] {
  const wanted = query.filter.trim().toLowerCase();
  const until = VERSIONS.indexOf(query.version);
  return entries.filter(
    (entry) =>
      (query.category === 'all' || entry.kind === query.category) &&
      (query.deprecated || entry.deprecated === undefined) &&
      (until < 0 || VERSIONS.indexOf(entry.since) <= until) &&
      (!wanted ||
        `${entry.name} ${entry.description}`.toLowerCase().includes(wanted)),
  );
}

function add<Tag extends keyof HTMLElementTagNameMap>(
  parent: Element,
  tag: Tag,
  text?: string,
): HTMLElementTagNameMap[Tag] {
  const node = parent.appendChild(parent.ownerDocument.createElement(tag));
  if (text !== undefined) node.textContent = text;
  return node;
}

function addType(cell: Element, type: string): void {
  const code = add(cell, 'code', type);
  code.style.whiteSpace = 'pre-wrap';
  if (type.length <= LONG) return;
  code.textContent = `${type.slice(0, LONG)}…`;
  const button = add(cell, 'button', 'Show the whole type');
  button.type = 'button';
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(isOpen));
    button.textContent = isOpen ? 'Show less' : 'Show the whole type';
    code.textContent = isOpen ? type : `${type.slice(0, LONG)}…`;
  });
}

function addRow(body: Element, entry: ReferenceEntry): void {
  const row = add(body, 'tr');
  row.id = `api-${entry.kind}-${entry.name}`;
  const head = add(row, 'th');
  head.scope = 'row';
  add(head, 'a', entry.name).href = `#${row.id}`;
  addType(add(row, 'td'), entry.type);
  add(row, 'td', entry.readonly ? 'read only' : (entry.default ?? '—'));
  add(row, 'td', entry.since);
  const about = add(row, 'td', entry.description);
  if (entry.deprecated !== undefined)
    add(about, 'strong', ` Deprecated: ${entry.deprecated}`);
}

export function renderReference(
  target: HTMLElement,
  entries: readonly ReferenceEntry[],
  query: ReferenceQuery,
): void {
  const found = filterEntries(entries, query);
  target.replaceChildren();
  add(target, 'p', `${found.length} of ${entries.length} entries`).setAttribute(
    'role',
    'status',
  );
  for (const [kind, title] of Object.entries(GROUPS)) {
    if (query.category !== 'all' && query.category !== kind) continue;
    const rows = found.filter((entry) => entry.kind === kind);
    if (!rows.length) {
      if (!entries.some((entry) => entry.kind === kind))
        add(target, 'p', `${title}: war-data-view has none.`);
      continue;
    }
    const wrap = add(target, 'div');
    wrap.style.cssText = 'overflow:auto;max-block-size:24rem';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', title);
    const table = add(wrap, 'table');
    add(table, 'caption', `${title} (${rows.length})`);
    const head = add(add(table, 'thead'), 'tr');
    for (const name of ['Name', 'Type', 'Default', 'Since', 'Description'])
      add(head, 'th', name).scope = 'col';
    const body = add(table, 'tbody');
    for (const entry of rows) addRow(body, entry);
  }
}
