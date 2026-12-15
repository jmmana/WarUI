/**
 * Drawer page-content behaviors (push/shrink/reveal), responsive modeMap,
 * offset publishing, stagger transitions, keyboard-aware viewport and unstyled mode.
 * Roadmap IDs: DRAW-A02-F01, DRAW-A02-F02, DRAW-A02-F03, DRAW-A09-F20.
 */
import { css } from 'lit';
import type { WarDrawer, WarDrawerModeDetail } from '../war-drawer.js';
import type { DrawerInternals } from './internals.js';

const internal = (host: WarDrawer) => host as unknown as DrawerInternals;

export const styles = css`
  :host([keyboard-aware]) .panel {
    max-block-size: 100vh;
    max-block-size: 100dvh;
    max-block-size: var(--war-visual-viewport-height, 100dvh);
  }
  :host([content-behavior='reveal'][mode='persistent']) .panel {
    transform: none;
    box-shadow: none;
    transition: none;
  }
  :host([stagger]) .body ::slotted(*) {
    opacity: 0;
    translate: 0 0.5rem;
    transition:
      opacity 200ms,
      translate 200ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(*) {
    opacity: 1;
    translate: none;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(2)) {
    transition-delay: 80ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(3)) {
    transition-delay: 160ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(n + 4)) {
    transition-delay: 240ms;
  }
  :host([unstyled]) .panel {
    background: transparent;
    box-shadow: none;
    border: 0;
    border-radius: 0;
  }
  :host([unstyled]) header,
  :host([unstyled]) footer,
  :host([unstyled]) .body {
    padding: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([stagger]) .body ::slotted(*) {
      transition: none;
    }
  }
`;

export function applyModeMap(host: WarDrawer): void {
  const self = internal(host);
  if (!host.modeMap) return;
  const match = Object.keys(host.modeMap)
    .map(Number)
    .filter(
      (width) =>
        width <=
        (host.modeBasis === 'container'
          ? (host.parentElement?.clientWidth ?? 0)
          : window.innerWidth),
    )
    .sort((a, b) => b - a)[0];
  if (match === undefined) return;
  const next = host.modeMap[match]!;
  const previous = host.mode;
  if (next === previous) return;
  host.toggleAttribute('data-instant', true);
  if (host.closeOnModeChange && self.target) void host.hide('mode-change');
  host.mode = next;
  self.emit<WarDrawerModeDetail>('mode-change', { previous, mode: next });
}

export function restoreContent(host: WarDrawer): void {
  const self = internal(host);
  if (!self.moved) return;
  self.moved.element.style.cssText = self.moved.style;
  self.moved = null;
}

export function syncContent(host: WarDrawer): void {
  const self = internal(host);
  const behavior = host.contentBehavior;
  const element =
    host.contentTarget ?? (host.previousElementSibling as HTMLElement | null);
  const open = self.phase === 'opening' || self.phase === 'open';
  if (behavior === 'overlay' || host.mode !== 'persistent' || !element) {
    restoreContent(host);
    return;
  }
  if (self.moved?.element !== element) {
    restoreContent(host);
    self.moved = { element, style: element.style.cssText };
  }
  const side = host.resolvedPlacement;
  const size = open ? self.pixels() : 0;
  element.style.cssText = self.moved.style;
  element.style.transition =
    'margin var(--war-drawer-duration, 220ms), translate var(--war-drawer-duration, 220ms)';
  if (behavior === 'shrink') {
    element.style.setProperty(`margin-${side}`, `${size}px`);
    return;
  }
  const away = side === 'left' || side === 'top' ? size : -size;
  element.style.translate =
    side === 'left' || side === 'right' ? `${away}px 0` : `0 ${away}px`;
  if (behavior === 'reveal') {
    element.style.position = 'relative';
    element.style.zIndex = 'calc(var(--war-drawer-layer, 1000) + 1)';
    element.style.background = 'var(--war-color-surface)';
  }
}

export function syncOffsets(host: WarDrawer): void {
  const self = internal(host);
  const side = host.resolvedPlacement;
  const shown =
    host.mode === 'permanent' ||
    self.phase === 'opening' ||
    self.phase === 'open';
  const name = `--war-drawer-offset-${side}`;
  if (self.published && self.published !== name)
    host.parentElement?.style.removeProperty(self.published);
  if (!host.publishOffsets) return;
  self.published = name;
  host.parentElement?.style.setProperty(name, `${shown ? self.pixels() : 0}px`);
}

export function onKeyboard(host: WarDrawer): void {
  if (!host.keyboardAware) return;
  const height = window.visualViewport?.height ?? window.innerHeight;
  host.style.setProperty('--war-visual-viewport-height', `${height}px`);
  if (height < window.innerHeight)
    host.querySelector<HTMLElement>(':focus')?.scrollIntoView({
      block: 'nearest',
    });
}
