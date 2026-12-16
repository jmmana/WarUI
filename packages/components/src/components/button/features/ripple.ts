/**
 * Ripple (`ripple`, `ripple-max-concurrent`, `ripple-pool-size`): a press
 * wave from the pointer, with recycled elements.
 */
import { css } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='ripple'] {
      position: absolute;
      inline-size: 0.75rem;
      block-size: 0.75rem;
      margin: -0.375rem 0 0 -0.375rem;
      border-radius: 50%;
      background: currentcolor;
      opacity: 0.3;
      pointer-events: none;
      animation: war-button-ripple 500ms ease-out forwards;
    }
    @keyframes war-button-ripple {
      to {
        transform: scale(8);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      [part='ripple'] {
        display: none;
      }
    }
  }
`;

interface Ripples {
  live: HTMLElement[];
  pool: HTMLElement[];
}

const RIPPLES = new WeakMap<WarButton, Ripples>();

/** Returns the ripples in flight and the spare elements of a button. */
export function getRipples(host: WarButton): Ripples {
  let ripples = RIPPLES.get(host);
  if (!ripples) RIPPLES.set(host, (ripples = { live: [], pool: [] }));
  return ripples;
}

/** Removes a ripple and keeps its element for reuse. */
function recycleRipple(host: WarButton, ripple: HTMLElement | undefined): void {
  const { live, pool } = getRipples(host);
  const index = ripple ? live.indexOf(ripple) : -1;
  if (!ripple || index < 0) return;
  live.splice(index, 1);
  ripple.remove();
  if (pool.length < (host.ripplePoolSize ?? 4)) pool.push(ripple);
}

/** Starts a ripple at the pointer, or the centre for keyboard presses. */
export function addRipple(host: WarButton, event: PointerEvent | undefined): void {
  const base = getButtonBase(host);
  if (!host.ripple || !base) return;
  const { live, pool } = getRipples(host);
  const rect = base.getBoundingClientRect();
  while (live.length >= Math.max(1, host.rippleMaxConcurrent ?? 4))
    recycleRipple(host, live[0]);
  const ripple = pool.pop() ?? host.ownerDocument.createElement('span');
  ripple.setAttribute('part', 'ripple');
  ripple.setAttribute('aria-hidden', 'true');
  ripple.style.left = `${event ? event.clientX - rect.left : rect.width / 2}px`;
  ripple.style.top = `${event ? event.clientY - rect.top : rect.height / 2}px`;
  base.append(ripple);
  live.push(ripple);
  setTimeout(() => recycleRipple(host, ripple), 500);
}

/** Loads the activation feature that starts ripples. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
