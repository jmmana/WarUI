import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { AutoCompleteTreeRow } from './autocomplete-tree.js';
export function acSyncTree(h: WarAutocomplete): void {
  if (!h.treeData) {
    h['acTreeFlat'] = undefined;
    h['acTreeByItem'] = new Map();
    return;
  }
  h['acTreeFlat'] = autoCompleteFeature('tree').autoCompleteFlattenTree(
    h.treeData,
    {
      childrenField: h.childrenField,
      keyField: h.valueField || 'id',
      labelField: h.textField || 'label',
      hasChildrenField: h.hasChildrenField,
    },
  );
  h['acTreeByItem'] = new Map(h['acTreeFlat'].map((r) => [r.item, r]));
  h.options = h['acTreeFlat'].map((r) => r.item);
}

export function acTreeVisible(
  h: WarAutocomplete,
  flat: readonly OptionItem<unknown>[],
  query: string,
): readonly OptionItem<unknown>[] {
  const rows = h['acTreeFlat'] ?? [];
  const matched =
    query.trim() === ''
      ? undefined
      : new Set(
          flat.flatMap((o) => {
            const r = h['acTreeByItem'].get(o.item);
            return r ? [r.key] : [];
          }),
        );
  const keep = new Set(
    autoCompleteFeature('tree')
      .autoCompleteVisibleTreeRows(
        rows,
        new Set(h.expandedNodeKeys),
        matched,
        h.treeFilterMode,
      )
      .map((r) => r.key),
  );
  return h['optionModel'].options.filter((o) => {
    const r = h['acTreeByItem'].get(o.item);
    return r !== undefined && keep.has(r.key);
  });
}

export function acTreeSelectable(
  h: WarAutocomplete,
  row: AutoCompleteTreeRow,
): boolean {
  return h.isNodeSelectable
    ? h.isNodeSelectable(row.item)
    : autoCompleteFeature('tree').autoCompleteNodeSelectable(
        row,
        h.selectableNodeKind,
      );
}

export function toggleTreeNode(
  h: WarAutocomplete,
  key: string,
  expand?: boolean,
): void {
  const open = new Set(h.expandedNodeKeys);
  const next = expand ?? !open.has(key);
  if (next === open.has(key)) return;
  if (next) open.add(key);
  else open.delete(key);
  h.expandedNodeKeys = [...open];
  h['emit'](next ? 'node-expand' : 'node-collapse', { key });
  const row = h['acTreeFlat']?.find((r) => r.key === key);
  if (next && row && h.loadNodeChildren && !h['acTreeLoaded'].has(key)) {
    h['acTreeLoaded'].add(key);
    const kids = (row.item as Record<string, unknown>)[h.childrenField];
    if (!Array.isArray(kids) || kids.length === 0)
      void h.loadNodeChildren(row.item).then(
        (loaded) => {
          (row.item as Record<string, unknown>)[h.childrenField] = loaded;
          acSyncTree(h);
          h.requestUpdate();
        },
        (error: unknown) => {
          h['acTreeLoaded'].delete(key);
          h['emit']('child-load-error', { key, error });
        },
      );
  }
  h.requestUpdate();
}

export function reloadTreeNode(h: WarAutocomplete, key: string): void {
  h['acTreeLoaded'].delete(key);
  const row = h['acTreeFlat']?.find((r) => r.key === key);
  if (row) (row.item as Record<string, unknown>)[h.childrenField] = [];
  acSyncTree(h);
  toggleTreeNode(h, key, false);
  toggleTreeNode(h, key, true);
}

export function renderAcTreePrefix(
  h: WarAutocomplete,
  option: OptionItem<unknown>,
): unknown {
  const row = h['acTreeByItem'].get(option.item);
  if (!row) return nothing;
  const flatMode =
    h.treeFilterMode === 'flat' && h['typed'] && h['model'].inputValue.trim();
  const open =
    h.expandedNodeKeys.includes(row.key) ||
    Boolean(h['typed'] && h['model'].inputValue.trim() && !flatMode);
  return html`<span
      part="node-indent"
      aria-hidden="true"
      data-depth=${String(row.depth)}
      >${flatMode ? '' : '\u2003'.repeat(row.depth)}</span
    >${
      row.hasChildren
        ? html`<span
            part="node-toggle"
            aria-hidden="true"
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${(e: Event) => {
              e.stopPropagation();
              toggleTreeNode(h, row.key);
            }}
            >${open ? '\u25be' : '\u25b8'}</span
          >`
        : nothing
    }`;
}

registerAutoCompleteFeature('treeview', {
  acSyncTree,
  acTreeVisible,
  acTreeSelectable,
  toggleTreeNode,
  reloadTreeNode,
  renderAcTreePrefix,
});
