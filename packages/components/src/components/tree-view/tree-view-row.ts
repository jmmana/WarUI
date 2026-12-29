import { html, nothing, type TemplateResult } from 'lit';
import { safeHref } from '../card/card-interaction.js';
import type { TreeViewRow } from './tree-view-data.js';
import type { RowCheck, RowEdit } from './tree-view-host.js';
import type { WarTreeRenderer } from './tree-view-types.js';

/** Everything one row shows. */
export interface RowView {
  row: TreeViewRow;
  label: string;
  item: {
    kind?: unknown;
    icon?: string | undefined;
    href?: string | undefined;
    target?: string | undefined;
  };
  match: readonly [number, number] | undefined;
  tabbable: boolean;
  selected: boolean | undefined;
  checked: boolean | 'mixed' | undefined;
  disabled: boolean;
  /** Present once the code of the checks is here. */
  check: RowCheck | undefined;
  draggable: boolean;
  folderIcons: boolean;
  render: WarTreeRenderer | undefined;
  text(key: string): string;
  /** Present while nodes can be renamed. */
  edit: RowEdit | undefined;
  labelDir: string | undefined;
}

const chevron = html`<svg viewBox="0 0 16 16" aria-hidden="true">
  <path d="M6 3.5 10.5 8 6 12.5" />
</svg>`;
const folder = html`<svg viewBox="0 0 16 16" aria-hidden="true">
  <path d="M1.5 4h4.2l1.5 1.8h7.3v7.7h-13z" />
</svg>`;
const openFolder = html`<svg viewBox="0 0 16 16" aria-hidden="true">
  <path d="M1.5 13V4h4.2l1.5 1.8H13V7M1.5 13 4 7h11l-2.5 6z" />
</svg>`;
const file = html`<svg viewBox="0 0 16 16" aria-hidden="true">
  <path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3" />
</svg>`;

/** One node as a `treeitem`. */
export function renderRow(view: RowView): TemplateResult {
  const { row, checked, selected, disabled } = view;
  const loading = row.node.loadState === 'loading';
  const { edit } = view;
  return html`<div
    part="node${selected ? ' selected' : ''}${disabled ? ' disabled' : ''}"
    class="row"
    role="treeitem"
    data-key=${row.key}
    tabindex=${view.tabbable ? '0' : '-1'}
    style="--war-tree-level:${row.level - 1}"
    draggable=${view.draggable && !edit?.editor ? 'true' : nothing}
    aria-readonly=${edit?.isReadOnly || view.check?.isLocked ? 'true' : nothing}
    aria-describedby=${
      [edit?.describedBy, view.check?.describedBy].filter(Boolean).join(' ') ||
      nothing
    }
    data-readonly=${edit?.readOnlyStyle ?? nothing}
    aria-level=${row.level}
    aria-setsize=${row.setsize}
    aria-posinset=${row.posinset}
    aria-expanded=${row.expandable ? String(row.expanded) : nothing}
    aria-selected=${selected === undefined ? nothing : String(selected)}
    aria-checked=${checked === undefined ? nothing : String(checked)}
    aria-disabled=${disabled ? 'true' : nothing}
    aria-busy=${loading || edit?.isBusy ? 'true' : nothing}
  >
    <span part="expander" class=${loading ? 'busy' : ''} aria-hidden="true"
      >${row.expandable && !loading ? chevron : nothing}</span
    >
    ${view.check ? view.check.box : renderBox(checked)} ${renderIcon(view)}
    ${edit?.editor ?? renderLabel(view)} ${edit?.marks} ${view.check?.extra}
    ${renderState(view)}
  </div>`;
}

/** What goes on with the children: loading, none, or the error. */
function renderState(view: RowView) {
  const { loadState, children } = view.row.node;
  const status =
    loadState === 'loading'
      ? 'treeView.loading'
      : loadState === 'loaded' && !children.length && 'treeView.leaf';
  if (status) return html`<span part="status">${view.text(status)}</span>`;
  return loadState === 'error' && view.row.expanded
    ? html`<span part="error"
        >${view.text('treeView.loadError')}
        <button part="retry" type="button" tabindex=${view.tabbable ? 0 : -1}>
          ${view.text('treeView.retry')}
        </button></span
      >`
    : nothing;
}

function renderBox(checked: RowView['checked']) {
  return checked === undefined
    ? nothing
    : html`<span
        part="checkbox"
        data-state=${String(checked)}
        aria-hidden="true"
      ></span>`;
}

function renderIcon(view: RowView): TemplateResult {
  const { row, item, folderIcons } = view;
  // An item of kind `folder` stays a folder when it has nothing inside.
  const leaf = item.kind === 'folder' ? folder : file;
  const drawn = row.expandable ? (row.expanded ? openFolder : folder) : leaf;
  return html`<span part="icon" aria-hidden="true"
    ><slot name="icon-${row.key}"
      >${item.icon ?? (folderIcons ? drawn : '')}</slot
    ></span
  >`;
}

/** The label, with the match marked, as a link when the node has an address. */
function renderLabel(view: RowView): TemplateResult {
  const { row, item, label, match, render } = view;
  const marked = match
    ? html`${label.slice(0, match[0])}<mark part="match"
          >${label.slice(match[0], match[1])}</mark
        >${label.slice(match[1])}`
    : label;
  const content = render
    ? render(row.node.row as never, {
        key: row.key,
        level: row.level,
        expanded: row.expanded,
        selected: view.selected === true,
        checked: view.checked ?? false,
        disabled: view.disabled,
      })
    : html`<slot name="label-${row.key}">${marked}</slot>`;
  const href = item.href && !view.disabled ? safeHref(item.href) : '';
  return href
    ? html`<a
        part="label link"
        href=${href}
        target=${item.target ?? nothing}
        rel=${item.target === '_blank' ? 'noopener noreferrer' : nothing}
        tabindex="-1"
        draggable="false"
        >${content}</a
      >`
    : html`<span part="label" dir=${view.labelDir ?? nothing}
        >${content}</span
      >`;
}
