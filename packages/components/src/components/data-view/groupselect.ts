import { html, nothing, type TemplateResult } from 'lit';
import { msg } from './paging-state.js';
import { registerDataViewFeatures } from './features.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';

type Key = string | number;

export interface WarDataViewGroupSelection {
  ids: Key[];
  /** Key paths of groups selected as a whole. */
  groupScopes: string[][];
  /** Ids inside a selected scope that were deselected. */
  excludedIds: Key[];
  /** Selected ids hidden by the current filter. */
  hiddenIds: Key[];
}

interface SelectHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  groupOptions?: WarDataViewGroupOptions;
  getGroups(): WarDataViewGroupInfo[];
  visibleKeys(): Key[];
  emit(name: string, detail: unknown): void;
}

export type WarDataViewTriState = 'checked' | 'unchecked' | 'indeterminate';

export function groupSelectionState(
  host: Pick<SelectHost, 'selectedKeys'>,
  group: Pick<WarDataViewGroupInfo, 'keys'>,
): WarDataViewTriState {
  const keys = group.keys ?? [];
  const chosen = keys.filter((k) => host.selectedKeys.includes(k)).length;
  return chosen === 0
    ? 'unchecked'
    : chosen === keys.length
      ? 'checked'
      : 'indeterminate';
}

function change(host: SelectHost, keys: Key[], scope: string[]): void {
  host.selectedKeys = keys;
  host.emit('selection-change', {
    keys,
    groupScopes: [scope],
    excludedIds: [],
  });
}

const find = (host: SelectHost, keyPath: string[]) =>
  host
    .getGroups()
    .find((g) => JSON.stringify(g.keyPath) === JSON.stringify(keyPath));

export function selectGroup(host: SelectHost, keyPath: string[]): void {
  const group = find(host, keyPath);
  if (!group || host.selectionMode === 'none') return;
  change(
    host,
    [...new Set([...host.selectedKeys, ...(group.keys ?? [])])],
    keyPath,
  );
}

export function deselectGroup(host: SelectHost, keyPath: string[]): void {
  const group = find(host, keyPath);
  if (!group) return;
  const drop = new Set(group.keys ?? []);
  change(
    host,
    host.selectedKeys.filter((k) => !drop.has(k)),
    keyPath,
  );
}

/** Selected ids, with the ones the filter hides reported separately. */
export function getSelection(host: SelectHost): WarDataViewGroupSelection {
  const visible = new Set(host.visibleKeys());
  const respects = host.groupOptions?.selectionRespectsFilter === true;
  const hidden = host.selectedKeys.filter((k) => !visible.has(k));
  return {
    ids: respects
      ? host.selectedKeys.filter((k) => visible.has(k))
      : [...host.selectedKeys],
    groupScopes: host
      .getGroups()
      .filter((g) => groupSelectionState(host, g) === 'checked')
      .map((g) => g.keyPath),
    excludedIds: [],
    hiddenIds: hidden,
  };
}

/** The checkbox of a group header, when groups can be selected. */
export function renderGroupCheckbox(
  host: SelectHost,
  group: WarDataViewGroupInfo,
): TemplateResult | typeof nothing {
  const isMany = host.selectionMode === 'multi' || host.selectionMode === 'multiple';
  if (!host.groupOptions?.groupSelectable || !isMany) return nothing;
  const state = groupSelectionState(host, group);
  return html`<input
    type="checkbox"
    part="group-checkbox"
    aria-label=${msg(host as never, 'group.select', `Select ${group.label}`, { label: group.label })
      .replace(/[\u2066-\u2069]/g, '')}
    aria-checked=${state === 'indeterminate' ? 'mixed' : String(state === 'checked')}
    .checked=${state === 'checked'}
    .indeterminate=${state === 'indeterminate'}
    @click=${(event: Event) => event.stopPropagation()}
    @change=${() =>
      state === 'checked'
        ? deselectGroup(host, group.keyPath)
        : selectGroup(host, group.keyPath)}
  />`;
}

registerDataViewFeatures({
  renderGroupCheckbox,
  selectGroup,
  deselectGroup,
  getSelection,
  groupSelectionState,
});
