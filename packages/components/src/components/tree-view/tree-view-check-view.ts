/** What a row shows of its check: the box, the lock reason and the count. */
import { css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { CheckModel } from './tree-view-check-model.js';
import type { TreeViewRow } from './tree-view-data.js';
import type { RowCheck, TreeViewHost } from './tree-view-host.js';

export const styles = css`
  [part='checkbox'],
  [part='checkbox-space'] {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    border: 1.5px solid transparent;
  }
  [part='checkbox'] {
    border-color: color-mix(
      in srgb,
      var(--war-color-on-surface) 65%,
      transparent
    );
    border-radius: 3px;
    background: var(--war-color-surface);
    color: var(--war-color-on-primary);
    font-size: 0.75rem;
    line-height: 1;
  }
  [part='checkbox'][data-radio] {
    border-radius: 50%;
  }
  [part='checkbox']:not([data-state='false']) {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
  }
  [part='checkbox'][data-state='true']::after {
    content: '✓';
  }
  [part='checkbox'][data-radio][data-state='true']::after {
    content: '●';
  }
  [part='checkbox'][data-state='mixed']::after {
    content: var(--war-tree-view-mixed-mark, '−');
  }
  .row[aria-disabled='true'] [part='checkbox'],
  [part='checkbox'][data-locked] {
    opacity: 0.45;
  }
  [part='checked-count'] {
    flex: none;
    font-size: 0.8em;
    opacity: 0.8;
  }
  [part='check-reason'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    [part='checkbox'],
    [part='checkbox']:not([data-state='false']) {
      forced-color-adjust: none;
      background: Canvas;
      border-color: CanvasText;
      color: CanvasText;
    }
  }
`;

/** The check of one row, ready to be drawn. */
export function renderRowCheck(
  host: TreeViewHost,
  model: CheckModel,
  row: TreeViewRow,
): RowCheck {
  const { node, key } = row;
  if (!model.isCheckable(node))
    return {
      checked: undefined,
      box: html`<span part="checkbox-space" aria-hidden="true"></span>`,
      extra: nothing,
      isLocked: false,
      describedBy: undefined,
    };
  const checked = model.computeShown(node);
  const isLocked = model.isLocked(node);
  const id = encodeURIComponent(key);
  const given = host.data.item(node).checkDisabledReason;
  const reason = isLocked
    ? typeof given === 'string'
      ? given
      : host.message('treeView.checkLocked')
    : '';
  const count = host.checkedCount ? model.computeCount(node) : 0;
  const ids = [isLocked ? `lock-${id}` : '', count ? `count-${id}` : ''];
  return {
    checked,
    isLocked,
    describedBy: ids.filter(Boolean).join(' ') || undefined,
    box: html`<span
      part="checkbox"
      data-state=${String(checked)}
      data-radio=${host.checkMode === 'radio' ? '' : nothing}
      data-locked=${isLocked ? '' : nothing}
      title=${reason || nothing}
      aria-hidden="true"
    ></span>`,
    extra: html`${
      count
        ? html`<span part="checked-count" id="count-${id}"
            >${host.message('treeView.checkedCount', { count })}</span
          >`
        : nothing
    }${
      isLocked
        ? html`<span part="check-reason" id="lock-${id}">${reason}</span>`
        : nothing
    }`,
  };
}

/** In radio mode, wraps each run of siblings in a named group. */
export function renderRadioGroups(
  host: TreeViewHost,
  rows: readonly TreeViewRow[],
  render: (row: TreeViewRow) => unknown,
): unknown {
  if (host.checkMode !== 'radio') return undefined;
  const groups: TreeViewRow[][] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (last && last[0]!.node.parent === row.node.parent) last.push(row);
    else groups.push([row]);
  }
  return repeat(
    groups,
    (group) => group[0]!.key,
    (group) => {
      const parent = group[0]!.node.parent;
      const drawn = repeat(group, (row) => row.key, render);
      return parent
        ? html`<div role="group" aria-label=${host.data.label(parent)}>
            ${drawn}
          </div>`
        : drawn;
    },
  );
}
