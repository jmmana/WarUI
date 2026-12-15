import type { WarTextBox } from '../war-text-box.js';

/** No motion in test mode, and `data-testid` on every part. */
export function apply(host: WarTextBox): void {
  if (host.testMode) host.style.setProperty('--war-motion-scale', '0');
  if (host.testId)
    for (const node of host.renderRoot.querySelectorAll('[part]'))
      node.setAttribute(
        'data-testid',
        `${host.testId}-${node.getAttribute('part')!.split(' ').pop()}`,
      );
}
