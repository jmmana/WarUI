/** Status dot placed in an external target element: ALER-A02. */
import { severityFor } from '../severity.js';
import type { AlertHost } from '../alert-host.js';
import type { WarAlert } from '../war-alert.js';

const dots = new WeakMap<object, HTMLElement>();

/** Creates, updates or removes the status dot of the alert in its target. */
export function sync(alert: WarAlert): void {
  const host = alert as unknown as AlertHost;
  const target =
    host.isConnected && host.open && host.statusIndicator ? host.target : null;
  if (!target) {
    release(alert);
    return;
  }
  let dot = dots.get(host);
  if (!dot) {
    dot = target.ownerDocument.createElement('span');
    dot.dataset.warAlertIndicator = '';
    dot.style.cssText =
      'display:inline-block;box-sizing:border-box;inline-size:.75rem;block-size:.75rem;border:1px solid currentColor;border-radius:50%;background:currentColor';
    dots.set(host, dot);
  }
  const label =
    typeof host.indicatorLabel === 'string' ? host.indicatorLabel.trim() : '';
  dot.dataset.severity = host.effectiveSeverity;
  dot.style.color = `var(--war-color-${severityFor(host.effectiveSeverity).tone})`;
  dot.style.filter = host.monochrome ? 'grayscale(1)' : '';
  if (label) {
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', label);
    dot.removeAttribute('aria-hidden');
  } else {
    dot.removeAttribute('role');
    dot.removeAttribute('aria-label');
    dot.setAttribute('aria-hidden', 'true');
  }
  if (dot.parentNode !== target) target.append(dot);
}

/** Removes the status dot from its target. */
export function release(host: WarAlert): void {
  dots.get(host)?.remove();
  dots.delete(host);
}
