import { getFeatureController } from '../../base/features.js';
import type { TreeViewRow } from './tree-view-data.js';
import type {
  ChecksFeature,
  EditingFeature,
  FilterFeature,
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
  const rows = all.filter((row) => host.canFocus(row));
  const has = (key: string) => rows.some((row) => row.key === key);
  let node =
    focused === undefined ? undefined : host.data.model.getNode(focused);
  while (node && !has(node.id)) node = node.parent;
  return (
    node?.id ?? rows.find((row) => selection.has(row.key))?.key ?? rows[0]?.key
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
    match: filter?.range(label),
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
