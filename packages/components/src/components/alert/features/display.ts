/** Status dot in an external target and windowed rendering of long message lists: ALER-A02, ALER-A11-F08. */
import { html } from 'lit';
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
    applyRelease(alert);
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
export function applyRelease(host: WarAlert): void {
  dots.get(host)?.remove();
  dots.delete(host);
}

/** Renders only the visible slice of a long message list. */
export function renderWindow(alert: WarAlert, list: string[]) {
  const host = alert as unknown as AlertHost;
  const size = 10 + Math.max(0, host.overscan) * 2;
  const start = Math.min(
    Math.max(0, host.firstMessage - host.overscan),
    Math.max(0, list.length - size),
  );
  return html`<div
    part="virtual"
    tabindex="0"
    @scroll=${(event: Event) => {
      host.firstMessage = Math.floor(
        (event.currentTarget as HTMLElement).scrollTop / 24,
      );
    }}
  >
    <ul
      part="messages"
      style=${`padding-block:${start * 24}px ${Math.max(0, list.length - start - size) * 24}px;margin:0`}
    >
      ${list
        .slice(start, start + size)
        .map(
          (text, index) =>
            html`<li
              style="block-size:24px"
              aria-setsize=${list.length}
              aria-posinset=${start + index + 1}
            >
              ${text}
            </li>`,
        )}
    </ul>
  </div>`;
}
