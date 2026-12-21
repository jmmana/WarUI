import type * as Actions from './features/actions.js';
import type * as Layout from './features/layout.js';
import type * as Route from './features/route.js';
import type * as Theming from './features/theming.js';
import type * as WindowControls from './features/window-controls.js';
import type { PropertyValues } from 'lit';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

/** Executes willUpdate for WarModal. @exception default-path */
export function willUpdate(host: ModalHost, changed: PropertyValues): void {
  host.onViewport(false);
  host.renderTime = performance.now();
  if (host.open) host.opened = true;
  if (changed.has('locale') && changed.get('locale') !== undefined)
    host.emit('locale-change', { locale: host.locale });
  if (changed.has('brand'))
    host.feature<typeof Theming>('theming')?.applyBrand(host as unknown as WarModal);
}

/** Executes updated for WarModal. @exception default-path */
export function updated(host: ModalHost, changed: PropertyValues): void {
  host.applySurfaceStyle();
  host.renders++;
  host.renderTime = performance.now() - host.renderTime;
  if (host.theme === 'light' || host.theme === 'dark')
    host.setAttribute('data-war-theme', host.theme);
  else host.removeAttribute('data-war-theme');
  if (host.unlock && host.shownModal === host.passive) host.hideDialog();
  if (host.open && !host.unlock) host.showDialog();
  else if (!host.open) {
    if (host.unlock) host.hideDialog();
    host.feature<typeof Layout>('layout')?.leavePortal(host as unknown as WarModal);
    if (changed.has('route') && host.route)
      host.feature<typeof Route>('route')?.onHistory(host as unknown as WarModal);
  } else if (host.unlock) {
    if (
      (changed.has('route') || changed.has('closeOnBack')) &&
      !host.routed &&
      (host.route || host.closeOnBack)
    )
      host.feature<typeof Route>('route')?.enterRoute(host as unknown as WarModal);
    if (changed.has('loader') && host.loader && !host.loaded)
      void host.feature<typeof Actions>('actions')?.load(host as unknown as WarModal);
    if (
      changed.has('compactBelow') &&
      host.compactBelow > 0 &&
      !host.observer &&
      host.dialog
    )
      host.feature<typeof Layout>('layout')?.observe(host as unknown as WarModal, host.dialog);
    if (changed.has('persistKey') && !host.box && host.persistKey)
      host.feature<typeof WindowControls>('windowControls')?.restoreSize(
        host as unknown as WarModal,
      );
  }
}
