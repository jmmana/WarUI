import type { SwatchesHost } from './features.js';
import { track } from './teardown.js';
import { str, rec } from './war-color-picker-a11y-ui-internals.js';

/* ---- popover focus management and trap (COLO-A08-F09, F10) ---- */
type Pop = SwatchesHost & {
  isOpen: boolean;
  requestOpen(o: boolean, r: string): void;
  returnTarget?: HTMLElement;
};

export const pop = (host: SwatchesHost) => host as Pop;

const first = (host: SwatchesHost): HTMLElement | null => {
  const root = host.shadowRoot;
  const where = str(rec(host).initialFocus, 'first');
  if (!root) return null;
  const pick = (sel: string) => root.querySelector<HTMLElement>(sel);
  if (where === 'input') return pick('.panel input, .overlay input');
  if (where === 'area' || where === 'hue')
    return pick(`[data-panel="${where}"] [role="slider"]`);
  return pick('.panel [tabindex="0"], .panel input');
};

const inerted = new WeakMap<object, Element[]>();

const inertTracked = new WeakSet<object>();

function releaseInert(host: SwatchesHost): void {
  for (const el of inerted.get(host) ?? []) el.removeAttribute('inert');
  inerted.delete(host);
}

/** Marks the siblings of the host and its ancestors inert while the overlay is open. */
function applyInertBackground(host: SwatchesHost): void {
    releaseInert(host);
    const list: Element[] = [];
    for (
      let node: Element = host;
      node.parentElement;
      node = node.parentElement
    )
      for (const sib of node.parentElement.children)
        if (
          sib !== node &&
          !sib.hasAttribute('inert') &&
          sib.tagName !== 'SCRIPT'
        ) {
          sib.setAttribute('inert', '');
          list.push(sib);
        }
    inerted.set(host, list);
    if (!inertTracked.has(host)) {
      inertTracked.add(host);
      track(host, () => {
        inertTracked.delete(host);
        releaseInert(host);
      });
    }
}


/** Returns focus to the trigger (or blurs the host) after the overlay closes. */
function restoreFocus(host: SwatchesHost, returnFocus: unknown): void {
    const doc = host.ownerDocument;
    if (returnFocus === false) {
      if (doc.activeElement === host)
        (host.shadowRoot?.activeElement as HTMLElement | null)?.blur();
      return;
    }
    if (!doc.activeElement || doc.activeElement === doc.body)
      (pop(host).returnTarget?.isConnected
        ? pop(host).returnTarget
        : (host as unknown as HTMLElement)
      )?.focus?.();
}


/** Traps or cycles Tab focus inside the open overlay. */
function handleOverlayTab(
  host: SwatchesHost,
  root: ShadowRoot,
  e: KeyboardEvent,
): void {
  if (e.key !== 'Tab' || !pop(host).isOpen) return;
  const r = rec(host);
  const items = [
    ...root.querySelectorAll<HTMLElement>(
      '.overlay [tabindex="0"], .overlay input, .overlay button',
    ),
  ].filter((n) => !n.hasAttribute('disabled'));
  const order = r.tabOrder as string[] | undefined;
  const list = order?.length
    ? order.flatMap((p) =>
        items.filter((n) => n.closest(`[data-panel="${p}"]`)),
      )
    : items;
  const active = root.activeElement as HTMLElement | null;
  const edge = e.shiftKey
    ? active === list[0]
    : active === list[list.length - 1];
  if (r.trapFocus === false) {
    if (edge && r.closeOnBlur === true)
      pop(host).requestOpen(false, 'blur');
    e.stopPropagation();
    return;
  }
  if (edge) {
    host.event('focusEscapeAttempt', { shift: e.shiftKey });
    (r.onFocusEscapeAttempt as ((d: unknown) => void) | undefined)?.({
      shift: e.shiftKey,
    });
  }
  if (order?.length && list.length) {
    e.preventDefault();
    e.stopPropagation();
    const at = active ? list.indexOf(active) : -1;
    const next = (at + (e.shiftKey ? -1 : 1) + list.length) % list.length;
    list[next]!.focus();
  }
}


export function wireOverlay(host: SwatchesHost): void {
  if (opened.has(host)) return;
  opened.add(host);
  host.addEventListener('openChange', (event) => {
    const { open } = (event as CustomEvent<{ open: boolean }>).detail;
    const r = rec(host);
    if (open) {
      if (r.initialFocus)
        void (
          host as unknown as HTMLElement & { updateComplete: Promise<unknown> }
        ).updateComplete.then(() => setTimeout(() => first(host)?.focus(), 0));
      if (r.inertBackground === true)
        void (
          host as unknown as { updateComplete: Promise<unknown> }
        ).updateComplete.then(() => {
          applyInertBackground(host);
        });
    } else {
      releaseInert(host);
      setTimeout(() => restoreFocus(host, r.returnFocus), 0);
    }
  });
  const root = host.shadowRoot!;
  root.addEventListener(
    'keydown',
    (event) => {
      handleOverlayTab(host, root, event as KeyboardEvent);
    },
    true,
  );
}

const opened = new WeakSet<object>();
