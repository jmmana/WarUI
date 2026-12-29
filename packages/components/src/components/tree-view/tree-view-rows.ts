import { repeat } from 'lit/directives/repeat.js';
import { featureModule, getFeatureController } from '../../base/features.js';
import type { TreeViewRow } from './tree-view-data.js';
import type {
  ChecksFeature,
  EditingFeature,
  ExpansionFeature,
  FilterFeature,
  TreeViewHost,
  VirtualModule,
} from './tree-view-host.js';
import { renderRow } from './tree-view-row.js';
import type { WarTreeView } from './war-tree-view.js';

/** What the element lends to the drawing of its rows. */
export interface RowContext {
  host: WarTreeView;
  selection: ReadonlySet<string>;
  current: string | undefined;
  isFormDisabled: boolean;
}

/** The key whose row can be reached with Tab. */
export function getCurrentKey(
  host: WarTreeView,
  all: readonly TreeViewRow[],
  focused: string | undefined,
  selection: ReadonlySet<string>,
): string | undefined {
  // Stops at the first match: a long tree is not walked for every draw.
  const find = (test: (key: string) => boolean) =>
    all.find((row) => test(row.key) && host.canFocus(row));
  let node =
    focused === undefined ? undefined : host.data.model.getNode(focused);
  while (node && !find((key) => key === node!.id)) node = node.parent;
  if (node) return node.id;
  const chosen = selection.size && find((key) => selection.has(key));
  return (chosen || find(() => true))?.key;
}

/** Rows drawn while the virtual renderer is on its way. */
export const PLAIN_ROWS = 500;

/** The rows of the tree: plain, grouped by the checks, or virtual. */
export function renderRowList(
  host: WarTreeView,
  rows: readonly TreeViewRow[],
  state: {
    selection: ReadonlySet<string>;
    focused: string | undefined;
    isFormDisabled: boolean;
  },
) {
  const current = getCurrentKey(host, rows, state.focused, state.selection);
  const context = { host, current, ...state };
  const draw = (row: TreeViewRow) => renderNodeRow(context, row);
  const virtual =
    rows.length > PLAIN_ROWS || host.virtual
      ? featureModule<VirtualModule>(host, 'virtual')
      : undefined;
  if (virtual)
    return virtual.renderRows(
      host as TreeViewHost,
      rows,
      rows.findIndex((row) => row.key === current),
      draw,
    );
  const shown = rows.slice(0, PLAIN_ROWS);
  const checks = getFeatureController<ChecksFeature>(host, 'checkboxes');
  return (
    (host.checkboxes && checks?.renderGroups(shown, draw)) ||
    repeat(shown, (row) => row.key, draw)
  );
}

/** One row with the state of the element applied. */
export function renderNodeRow(context: RowContext, row: TreeViewRow) {
  const { host, current } = context;
  const checks = getFeatureController<ChecksFeature>(host, 'checkboxes');
  const filter = getFeatureController<FilterFeature>(host, 'filter');
  const label = host.data.label(row.node);
  const disabled =
    host.disabled || context.isFormDisabled || host.data.isDisabled(row.node);
  const selectable = host.selectionMode !== 'none';
  const isSelected = context.selection.has(row.key);
  const editing = getFeatureController<EditingFeature>(host, 'editing');
  const check = host.checkboxes ? checks?.getRowCheck(row) : undefined;
  return renderRow({
    check,
    edit: editing?.getRowEdit(row),
    labelDir: host.getAttribute('dir') === 'auto' ? 'auto' : undefined,
    row,
    label,
    item: host.data.item(row.node),
    match:
      filter?.range(label) ??
      getFeatureController<ExpansionFeature>(host, 'expansion')?.getRange(
        label,
      ),
    tabbable: row.key === current,
    selected: selectable || isSelected ? isSelected : undefined,
    // Until the code of the checks arrives every box is empty.
    checked: check ? check.checked : host.checkboxes ? false : undefined,
    disabled,
    draggable: host.reorderable && !disabled,
    folderIcons: host.folderIcons,
    render: host.renderNode,
    text: (key) => host.message(key),
  });
}
