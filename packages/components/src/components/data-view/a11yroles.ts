import { registerDataViewFeatures } from './features.js';

export type WarDataViewResolvedRole = 'list' | 'listbox' | 'grid';

interface RoleHost extends HTMLElement {
  a11yRole?: 'auto' | WarDataViewResolvedRole;
  itemInteractive?: boolean;
  layout: string;
  selectionMode: string;
  readonly shadowRoot: ShadowRoot | null;
}

const applied = new WeakMap<object, WarDataViewResolvedRole>();
const warned = new WeakSet<object>();

/** Decision table: layout x selectionMode x itemInteractive. */
export function resolveRole(host: RoleHost): WarDataViewResolvedRole {
  const wanted = host.a11yRole;
  if (wanted === 'list' || wanted === 'listbox' || wanted === 'grid')
    return wanted;
  if (host.itemInteractive) return 'grid';
  if (host.layout !== 'list' && host.layout !== 'compact') return 'grid';
  return host.selectionMode && host.selectionMode !== 'none'
    ? 'listbox'
    : 'list';
}

const ITEM_ROLE = { list: 'listitem', listbox: 'option', grid: 'row' } as const;

/** Applies the resolved ARIA pattern after each render. */
export function syncRoles(host: RoleHost): void {
  const role = resolveRole(host);
  const root = host.shadowRoot;
  if (!root) return;
  computeContainerOfSyncRolesMain(role, host, root);
  for (const row of root.querySelectorAll<HTMLElement>('[data-war-row]')) {
    row.setAttribute('role', ITEM_ROLE[role]);
    if (role === 'list') row.removeAttribute('aria-selected');
    for (const cell of row.querySelectorAll<HTMLElement>(
      role === 'grid' ? '[data-war-cell]' : '[role="gridcell"]',
    )) {
      if (role === 'grid') {
        cell.setAttribute('role', 'gridcell');
        cell.removeAttribute('data-war-cell');
      } else {
        cell.setAttribute('data-war-cell', '');
        cell.removeAttribute('role');
      }
    }
  }
  const previous = applied.get(host);
  applied.set(host, role);
  if (previous !== undefined && previous !== role)
    host.dispatchEvent(
      new CustomEvent('war-role-change', {
        detail: { previous, role },
        bubbles: true,
        composed: true,
      }),
    );
}

registerDataViewFeatures({ resolveRole: resolveRole, syncRoles: syncRoles });

/** Computes container of sync roles main for syncRoles. */
function computeContainerOfSyncRolesMain(role: string, host: RoleHost, root: ShadowRoot) {
  if (role === 'listbox' &&
    host.itemInteractive &&
    host.a11yRole === 'listbox' &&
    !warned.has(host)) {
    warned.add(host);
    console.warn(
      'WarDataView: a11yRole "listbox" with itemInteractive content is invalid; options must not contain interactive controls.'
    );
  }
  const container = root.querySelector<HTMLElement>('[data-war-container]');
  if (container) {
    container.setAttribute('role', role);
    if (role === 'grid') {
      container.removeAttribute('aria-multiselectable');
    } else {
      container.removeAttribute('aria-rowcount');
      container.removeAttribute('aria-colcount');
    }
    if (role !== 'list' && host.selectionMode === 'multiple')
      container.setAttribute('aria-multiselectable', 'true');
    else container.removeAttribute('aria-multiselectable');
    if (role === 'grid' && host.selectionMode === 'multiple')
      container.setAttribute('aria-multiselectable', 'true');
    const empty = root.querySelector<HTMLElement>('[part="empty"]');
    if (empty) {
      if (!empty.id) empty.id = 'war-empty';
      container.setAttribute('aria-describedby', empty.id);
    } else container.removeAttribute('aria-describedby');
  }
}
