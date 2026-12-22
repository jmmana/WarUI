/** Layout of the fields (loaded as the form connects): the sheets and marks. */
import type { ReactiveController } from 'lit';
import { arrangedLayoutStyles, baseLayoutStyles } from '../form-layout-styles.js';
import { setRootStyles } from '../form-root-styles.js';
import type { WarForm } from '../war-form.js';

/** Marks the host and the body so the sheets in the root can reach the fields. */
function applyLayout(host: WarForm): void {
  const columns = Math.min(4, Math.max(1, Math.trunc(Number(host.columns) || 1)));
  const isArranged = host.layout !== 'vertical' || columns > 1;
  const form = host.querySelector<HTMLElement>(':scope > form');
  const body = form ?? host;
  host.setAttribute('data-war-form', '');
  host.toggleAttribute('data-war-form-body', !form);
  form?.setAttribute('data-war-form-body', '');
  for (const element of new Set([host, body])) {
    element.setAttribute('data-war-layout', host.layout);
    if (columns > 1) element.setAttribute('data-war-columns', String(columns));
    else element.removeAttribute('data-war-columns');
  }
  // A container query cannot style its own container: it sits around the fields.
  const container = form ? host : host.parentElement;
  container?.toggleAttribute('data-war-container', isArranged);
  setRootStyles(host, baseLayoutStyles);
  setRootStyles(host, arrangedLayoutStyles);
}

/** Keeps the marks current. */
export function createController(host: WarForm): ReactiveController {
  let observer: MutationObserver | undefined;
  return {
    hostConnected() {
      if (observer || typeof MutationObserver === 'undefined') return;
      observer = new MutationObserver(() => applyLayout(host));
      observer.observe(host, { childList: true });
      applyLayout(host);
    },
    hostDisconnected() {
      observer?.disconnect();
      observer = undefined;
    },
    hostUpdate() {
      applyLayout(host);
    },
  };
}
