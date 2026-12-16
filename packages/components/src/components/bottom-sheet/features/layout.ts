/**
 * BottomSheet surface variants, radius, density, split layout, push target,
 * parent scaling/displacement and theme overrides.
 * Roadmap IDs: BSHT-A02-F01, BSHT-A02-F02, BSHT-A02-F03, BSHT-A02-F04,
 * BSHT-A02-F05, BSHT-A08-F01, BSHT-A08-F02.
 */
import { css } from 'lit';
import type { WarBottomSheet } from '../war-bottom-sheet.js';
import type { BottomSheetInternals } from './internals.js';

const internal = (host: WarBottomSheet) =>
  host as unknown as BottomSheetInternals;

export const styles = css`
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    color-scheme: dark;
  }
  :host([theme='light']),
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    --war-color-surface: Canvas;
    --war-color-on-surface: CanvasText;
    --war-color-border-subtle: color-mix(in srgb, CanvasText 30%, transparent);
  }
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    --war-color-surface: color-mix(in srgb, CanvasText 9%, Canvas);
  }
  .panel.floating {
    inset-block-end: calc(var(--war-sheet-bottom, 0px) + 0.75rem);
    inline-size: min(calc(100% - 1.5rem), var(--war-sheet-max-width, 40rem));
    border-block-end: 1px solid
      var(--war-sheet-border, var(--war-color-border-subtle, transparent));
    border-radius: var(--war-sheet-radius, 1rem);
  }
  .panel.glass {
    background: var(--war-sheet-background, var(--war-color-surface));
  }
  @supports (backdrop-filter: blur(1px)) {
    .panel.glass {
      background: var(
        --war-sheet-background,
        color-mix(in srgb, var(--war-color-surface) 72%, transparent)
      );
      backdrop-filter: blur(18px) saturate(1.4);
    }
  }
  .panel.flush {
    inline-size: 100%;
    --war-sheet-radius: 0px;
    box-shadow: none;
  }
  .panel.radius-none {
    --war-sheet-radius: 0px;
  }
  .panel.radius-sm {
    --war-sheet-radius: 0.375rem;
  }
  .panel.radius-md {
    --war-sheet-radius: 0.75rem;
  }
  .panel.radius-lg {
    --war-sheet-radius: 1rem;
  }
  .panel.radius-xl {
    --war-sheet-radius: 1.75rem;
  }
  .panel.flat {
    border-radius: 0;
  }
  .split {
    display: grid;
    grid-template-columns: var(--war-sheet-split, 1fr) 1fr;
    gap: 1rem;
  }
  @container (max-width: 30rem) {
    .split {
      grid-template-columns: 1fr;
    }
  }
  .compact {
    --war-sheet-padding: 0.25rem 0.75rem;
  }
  .comfortable {
    --war-sheet-padding: 1rem 1.25rem;
  }
  .scaled {
    scale: 0.94;
    translate: 0 -0.75rem;
  }
  .displaced {
    translate: 0 calc(-1 * var(--war-sheet-displace, 0px));
  }
`;

export function reserve(host: WarBottomSheet, height: number): void {
  const self = internal(host);
  if (!host.pushTarget) return;
  if (!self.pushed) {
    const element = host.ownerDocument.querySelector<HTMLElement>(
      host.pushTarget,
    );
    if (!element) return;
    const padding = element.style.paddingBlockEnd;
    self.pushed = { element, padding };
    self.sessionCleanups.push(() => {
      element.style.paddingBlockEnd = padding;
      self.pushed = null;
    });
  }
  self.pushed.element.style.paddingBlockEnd = `${height}px`;
}

export function syncTheme(host: WarBottomSheet): void {
  const dark =
    host.theme === 'dark' ||
    (host.theme !== 'light' && !!host.closest('[data-theme="dark"],.dark'));
  if (dark) host.setAttribute('data-war-theme', 'dark');
  else host.removeAttribute('data-war-theme');
}
