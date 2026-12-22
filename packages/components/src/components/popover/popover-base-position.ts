import { WarUIConfig } from '../../base/war-ui-config.js';
import { FOCUSABLE } from './popover-shared.js';
import { getPopoverHost } from './popover-host.js';
import { applyPanelRelease } from '../../controllers/overlay/floating-loader.js';
import {
  getPopoverSurface,
  loadPopoverSurface,
} from './popover-surface-loader.js';
import { WarPopoverBaseBinding } from './popover-base-binding.js';

/** Density, boundary, safe insets and repositioning of the popover. */
export abstract class WarPopoverBasePosition extends WarPopoverBaseBinding {
  /** The instance value, else the `WarUIConfig` default, else comfortable. */
  protected effectiveDensity(): 'compact' | 'comfortable' | 'spacious' {
    const value = this.density ?? WarUIConfig.get().density;
    return value === 'compact' || value === 'spacious' ? value : 'comfortable';
  }
  /** The element that limits collision detection, or `undefined` for the viewport. */
  boundaryElement(): Element | undefined {
    if (!this.boundary) return undefined;
    if (typeof this.boundary !== 'string') return this.boundary;
    return (
      (this.getRootNode() as Document | ShadowRoot).querySelector(
        this.boundary,
      ) ?? undefined
    );
  }
  /**
   * Safe-area insets in pixels. `--war-safe-area-*` custom properties simulate a notch.
   */
  safeInsets(): { top: number; right: number; bottom: number; left: number } {
    const doc = this.ownerDocument;
    const probe = doc.createElement('div');
    const sides = ['top', 'right', 'bottom', 'left'] as const;
    probe.style.setProperty('position', 'fixed');
    probe.style.setProperty('visibility', 'hidden');
    probe.style.setProperty('pointer-events', 'none');
    for (const side of sides)
      probe.style.setProperty(
        `padding-${side}`,
        `max(env(safe-area-inset-${side}, 0px), var(--war-safe-area-${side}, 0px))`,
      );
    this.renderRoot.append(probe);
    const style = getComputedStyle(probe);
    const out = { top: 0, right: 0, bottom: 0, left: 0 };
    for (const side of sides)
      out[side] =
        (Number.parseFloat(style.getPropertyValue(`padding-${side}`)) || 0) +
        this.safeAreaPadding +
        this.collisionPadding;
    probe.remove();
    return out;
  }
  /** Recomputes the position of the open panel. */
  async reposition(): Promise<void> {
    const host = getPopoverHost(this);
    // Nothing to place (closed or inline): do not download the panel code for it.
    if (!host.present || this.inline) return applyPanelRelease(host.panel);
    const surface = getPopoverSurface() ?? (await loadPopoverSurface());
    await surface?.updatePanelPosition(host);
  }
  private focusables(): HTMLElement[] {
    const host = getPopoverHost(this);
    const panel = host.panel;
    if (!panel) return [];
    const found: HTMLElement[] = [];
    const walk = (node: Element): void => {
      if (node instanceof HTMLSlotElement) {
        for (const child of node.assignedElements()) walk(child);
        return;
      }
      if (node.matches(FOCUSABLE)) found.push(node as HTMLElement);
      for (const child of node.children) walk(child);
    };
    walk(panel);
    return found;
  }
  /**
   * Moves focus into the panel.
   */
  focusPanel(): void {
    const host = getPopoverHost(this);
    (this.focusables()[0] ?? host.panel)?.focus();
  }
}
