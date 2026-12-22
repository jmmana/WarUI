import type { MegaMenuHost } from './mega-menu-host.js';

/** Closes the open submenu and returns focus to its parent. */
export function closeSubmenu(host: MegaMenuHost): void {
  const parent = host.sub;
  host.sub = '';
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.renderRoot
      .querySelector<HTMLElement>(`[data-sub="${parent}"]`)
      ?.focus(),
  );
}

/** Moves focus inside a panel with the keyboard. */
export function handlePanelKey(
  host: MegaMenuHost,
  event: KeyboardEvent,
  target: HTMLElement,
): void {
  const links = host.panelLinks();
  const at = links.indexOf(target);
  const key = event.key;
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    event.preventDefault();
    links[
      (at + (key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
    ]?.focus();
  } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
    handlePanelSideKey(host, event, target, links);
  } else if (key === 'Home' || key === 'End') {
    event.preventDefault();
    (key === 'Home' ? links[0] : links[links.length - 1])?.focus();
  } else if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
    host.typeahead(key, links);
  }
}

/** Handles the left and right arrows inside a panel. */
export function handlePanelSideKey(
  host: MegaMenuHost,

  event: KeyboardEvent,
  target: HTMLElement,
  links: HTMLElement[],
): void {
  const forward = (event.key === 'ArrowRight') !== (host.direction === 'rtl');
  const subId = target.dataset.sub;
  if (forward && subId) {
    event.preventDefault();
    host.sub = subId;
    host.requestUpdate();
    void host.updateComplete.then(() =>
      host.renderRoot.querySelector<HTMLElement>('.sub .link')?.focus(),
    );
  } else if (!forward && host.sub) {
    event.preventDefault();
    closeSubmenu(host);
  } else if (focusPanelNeighbour(host, target, links, forward)) {
    event.preventDefault();
  }
}

/** Focuses the link in the neighbouring column, if there is one. */
export function focusPanelNeighbour(
  _host: MegaMenuHost,

  from: HTMLElement,
  links: HTMLElement[],
  forward: boolean,
): boolean {
  const r = from.getBoundingClientRect();
  let best: HTMLElement | undefined;
  let score = Infinity;
  for (const link of links) {
    if (link === from) continue;
    const b = link.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (r.left + r.width / 2);
    const along = forward ? dx : -dx;
    if (along <= 4) continue;
    const value = along + Math.abs(b.top - r.top) * 3;
    if (value < score) {
      score = value;
      best = link;
    }
  }
  best?.focus();
  return Boolean(best);
}
