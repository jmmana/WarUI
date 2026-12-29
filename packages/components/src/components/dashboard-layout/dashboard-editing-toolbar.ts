/** The page's own toolbar: there only in edit mode, walked by keys, and given back as it was. */
import { getSpeaker } from './dashboard-editing-messages.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const ITEMS =
  'button, [href], input, select, textarea, [contenteditable], [tabindex]';
/** Where the arrow, Home and End keys already mean something. */
const TEXT_ENTRY =
  'input:not([type=button], [type=submit], [type=reset], [type=checkbox]), textarea, select, [contenteditable]:not([contenteditable="false"])';
const NAMES = ['aria-label', 'aria-labelledby'] as const;

export interface DashboardToolbar {
  /** Puts the toolbar in the page in edit mode and takes it out in view mode. */
  sync(): void;
  close(): void;
}

/** True when the key is the toolbar's to use: not typed in a field, not a shortcut. */
function isToolbarKey(event: KeyboardEvent): boolean {
  if (event.defaultPrevented) return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  // The path reaches into components that draw their field in a shadow root.
  const from = event.composedPath()[0] as Element;
  return !from.matches(TEXT_ENTRY);
}

/** Moves focus along a toolbar with the arrow, Home and End keys. */
function handleToolbarKey(event: Event): void {
  const { key, target, currentTarget } = event as KeyboardEvent;
  if (!isToolbarKey(event as KeyboardEvent)) return;
  const bar = currentTarget as HTMLElement;
  const items = [...bar.querySelectorAll<HTMLElement>(ITEMS)].filter(
    (item) =>
      !item.matches(':disabled') && item.getAttribute('tabindex') !== '-1',
  );
  const at = items.indexOf(target as HTMLElement);
  // Reading order: in right to left, the next item is on the left.
  const ahead = getComputedStyle(bar).direction === 'rtl' ? -1 : 1;
  const next = {
    ArrowRight: (at + ahead + items.length) % items.length,
    ArrowLeft: (at - ahead + items.length) % items.length,
    Home: 0,
    End: items.length - 1,
  }[key];
  if (at < 0 || next === undefined) return;
  event.preventDefault();
  items[next]!.focus();
}

/** True when the focus is on this element or inside it. */
export function hasFocusWithin(element: Element): boolean {
  const root = element.getRootNode() as Document | ShadowRoot;
  return element.contains(root.activeElement);
}

/** Focus for a control that went away: the first panel, else the dashboard. */
export function focusDashboard(host: WarDashboardLayout): void {
  const tile = host.shadowRoot?.querySelector<HTMLElement>(
    '.tile[tabindex="0"]',
  );
  if (tile) return tile.focus();
  if (!host.hasAttribute('tabindex')) {
    host.tabIndex = -1;
    host.addEventListener('blur', () => host.removeAttribute('tabindex'), {
      once: true,
    });
  }
  host.focus();
}

/** Takes a toolbar of the page into the edit rules of `host`. */
export function createDashboardToolbar(
  host: WarDashboardLayout,
  toolbar: HTMLElement,
): DashboardToolbar {
  // Where the toolbar stands while it is out of the page.
  const place = host.ownerDocument.createComment('toolbar');
  toolbar.before(place);
  const added: string[] = [];
  const add = (name: string, value: string) => {
    toolbar.setAttribute(name, value);
    added.push(name);
  };
  if (!toolbar.hasAttribute('role')) add('role', 'toolbar');
  const isUnnamed = !NAMES.some((name) => toolbar.hasAttribute(name));
  const getName = () => getSpeaker(host).text('dashToolbar');
  if (isUnnamed) add('aria-label', getName());
  toolbar.addEventListener('keydown', handleToolbarKey);
  return {
    sync() {
      // The language may have changed since the name was written.
      if (isUnnamed && toolbar.getAttribute('aria-label') !== getName())
        toolbar.setAttribute('aria-label', getName());
      if (host.mode === 'edit') {
        if (!toolbar.isConnected) place.after(toolbar);
        return;
      }
      const hasFocus = hasFocusWithin(toolbar);
      toolbar.remove();
      if (hasFocus) focusDashboard(host);
    },
    close() {
      if (!toolbar.isConnected) place.after(toolbar);
      place.remove();
      toolbar.removeEventListener('keydown', handleToolbarKey);
      for (const name of added) toolbar.removeAttribute(name);
    },
  };
}
