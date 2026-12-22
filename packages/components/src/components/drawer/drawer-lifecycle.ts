import { holdScroll } from './drawer-scroll-lock.js';
import type * as Swipe from './features/swipe.js';
import type * as Resize from './features/resize.js';
import type { PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { DrawerHost } from './drawer-host.js';
import type { WarDrawer } from './war-drawer.js';

/** Executes willUpdate for WarDrawer. */
export function willUpdate(host: DrawerHost, changed: PropertyValues): void {
  if (changed.has('modeMap')) host.applyModeMap();
  if (changed.has('controlled') && host.mounted && host.controlled)
    devWarn(
      'war-drawer',
      'switching from uncontrolled to controlled at runtime is not supported.',
    );
}

/** Executes firstUpdated for WarDrawer. */
export function firstUpdated(host: DrawerHost): void {
  host.mounted = true;
  if (host.loadContent && host.mountStrategy === 'eager')
    void host.prefetchContent();
  host.measureScrollEnd();
  host.warnConfiguration();
  if (!host.label)
    devWarn('war-drawer', 'add a `label` so screen readers can name the drawer.');
  host.onHash();
  if (host.persistKey) host.feature<typeof Resize>('resize')?.loadSize(host as unknown as WarDrawer);
  if ((host.defaultOpen || host.open) && host.mode !== 'permanent')
    void host.request(true, 'initial', 'prop').then(() =>
      host.emit('hydrated', { open: host.open }),
    );
}

/** Executes updated for WarDrawer. */
export function updated(host: DrawerHost, changed: PropertyValues): void {
  if (
    changed.has('open') &&
    host.open &&
    host.loadContent &&
    host.mountStrategy !== 'eager'
  )
    void host.prefetchContent();
  if (
    changed.has('open') &&
    changed.get('open') !== undefined &&
    host.open !== host.target
  ) {
    const asked = host.asked;
    // An answer to our own request already ran the before event.
    if (asked?.next === host.open)
      void host.commit(asked.next, asked.reason, 'prop', asked.result);
    else void host.request(host.open, 'programmatic', 'prop');
  }
  host.syncDialog();
  // A mode change while open renders a new root, which starts hidden.
  if (changed.has('mode') && host.phase === 'open')
    host.renderRoot
      .querySelector('.root')
      ?.toggleAttribute('data-visible', true);
  host.syncContent();
  host.syncOffsets();
  host.syncTestIds();
  host.syncDirection();
  host.diagnose();
  if (changed.has('hash') && host.hash) host.onHash();
  if (changed.has('persistKey') && host.persistKey && !host.keyLoaded)
    host.feature<typeof Resize>('resize')?.loadSize(host as unknown as WarDrawer);
  if (changed.has('keyboardAware')) {
    if (host.keyboardAware) host.onKeyboard();
    else host.style.removeProperty('--war-visual-viewport-height');
  }
  holdScroll(host as unknown as WarDrawer, host.scrollLock && host.phase !== 'closed');
  const panel = host.renderRoot.querySelector<HTMLElement>('.panel');
  if (panel && typeof ResizeObserver === 'function' && !host.sizeObserver) {
    host.sizeObserver = new ResizeObserver(() => host.reportSize());
    host.sizeObserver.observe(panel);
    host.disposables.add(() => {
      host.sizeObserver?.disconnect();
      host.sizeObserver = null;
    });
  }
}

/** Registers viewport, routing, resize, and keyboard listeners when the drawer connects. */
export function setupDrawerConnection(host: DrawerHost): void {
    const observer = new MutationObserver(() => host.requestUpdate());
    for (let node = host.parentElement; node; node = node.parentElement)
      observer.observe(node, { attributeFilter: ['dir'] });
    host.disposables.add(() => observer.disconnect());
    window.addEventListener('resize', host.onViewport);
    window.addEventListener('popstate', host.onBack);
    window.visualViewport?.addEventListener('resize', host.onKeyboard);
    host.disposables.add(() => {
      window.removeEventListener('popstate', host.onBack);
      window.visualViewport?.removeEventListener('resize', host.onKeyboard);
    });
    document.addEventListener('keydown', host.onHotkey);
    document.addEventListener('war-drawer-messages', host.onMessages);
    window.addEventListener('popstate', host.onNavigate);
    window.addEventListener('popstate', host.onHash);
    window.addEventListener('hashchange', host.onHash);
    host.disposables.add(() => {
      window.removeEventListener('popstate', host.onHash);
      window.removeEventListener('hashchange', host.onHash);
    });
    if (typeof ResizeObserver === 'function' && host.parentElement) {
      const parent = new ResizeObserver(() => {
        if (host.modeBasis === 'container') host.applyModeMap();
      });
      parent.observe(host.parentElement);
      host.disposables.add(() => parent.disconnect());
    }
    host.disposables.add(() => {
      document.removeEventListener('war-drawer-messages', host.onMessages);
      window.removeEventListener('popstate', host.onNavigate);
      if (host.published)
        host.parentElement?.style.removeProperty(host.published);
    });
    host.disposables.add(() => {
      document.removeEventListener('keydown', host.onHotkey);
      host.feature<typeof Swipe>('swipe')?.cancel(host as unknown as WarDrawer);
    });
    host.disposables.add(() => {
      window.removeEventListener('resize', host.onViewport);
      holdScroll(host as unknown as WarDrawer, false);
    });
    host.disposables.add(() => host.restoreContent());
    if (host.mounted) host.requestUpdate();
}

/** Releases scroll lock, pending hooks, and open promises when the drawer disconnects. */
export function teardownDrawerConnection(host: DrawerHost): void {
    // Settle everything quietly: no events fire after removal.
    host.token += 1;
    host.pending?.abort();
    host.pending = null;
    host.settleCurrent?.({ interrupted: true });
    const dialog = host.renderRoot.querySelector('dialog');
    if (dialog?.open) dialog.close();
    host.phase = host.target ? 'open' : 'closed';
    for (const resolve of host.waiters.splice(0)) resolve(host.last);
}
