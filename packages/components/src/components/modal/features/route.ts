/**
 * Modal URL hash routing and browser back-button dismissal.
 * Roadmap IDs: MODA-A01-F12, MODA-A04-F06.
 */
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export function enterRoute(host: WarModal): void {
  const view = host.ownerDocument.defaultView;
  if (!view || (!host.route && !host.closeOnBack)) return;
  const hash = host.route ? `#${host.route}` : view.location.hash;
  if (host.route && view.location.hash === hash) return;
  view.history.pushState({ warModal: true }, '', hash || view.location.href);
  internal(host).routed = true;
}

export function leaveRoute(host: WarModal): void {
  const self = internal(host);
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  if (self.routed) {
    self.routed = false;
    view.history.back();
  } else if (host.route && view.location.hash === `#${host.route}`)
    view.history.replaceState(null, '', view.location.pathname);
}

export function onHistory(host: WarModal): void {
  const self = internal(host);
  const view = host.ownerDocument.defaultView;
  if (!view || (!host.route && !host.closeOnBack)) return;
  const matches = host.route ? view.location.hash === `#${host.route}` : false;
  if (matches) host.show();
  else if (host.open && self.unlock) {
    self.routed = false;
    self.dismiss('back');
    if (host.open) enterRoute(host);
  }
}
