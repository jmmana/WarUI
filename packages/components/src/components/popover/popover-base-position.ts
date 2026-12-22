import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  getFloatingLibrary,
  loadFloatingLibrary,
  applyPanelHold,
  applyPanelRelease,
  type FloatingLibrary,
} from '../../controllers/overlay/floating-loader.js';
import { FOCUSABLE } from './popover-shared.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseBinding } from './popover-base-binding.js';

/** Density, boundary, safe insets and repositioning of the popover. */
export abstract class WarPopoverBasePosition extends WarPopoverBaseBinding {
  /** Recomputes the position of the open panel. */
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
  async reposition(): Promise<void> {
    const host = getPopoverHost(this);
    const panel = host.panel;
    const reference = host.reference();
    // A panel that stops being positioned (inline, no anchor) must not stay hidden.
    if (!panel || !reference || !host.present || this.inline)
      return applyPanelRelease(panel);
    const sheet =
      this.sheetBelow > 0 &&
      (this.ownerDocument.defaultView?.innerWidth ?? Infinity) <
        this.sheetBelow;
    panel.dataset.presentation = sheet ? 'sheet' : 'floating';
    if (sheet) return applyPanelRelease(panel);
    if (this.dock !== 'none') {
      applyPanelRelease(panel);
      this.applyDock(panel);
      return;
    }
    if (this.matchWidth && reference instanceof Element) {
      panel.style.inlineSize = `${reference.getBoundingClientRect().width}px`;
    }
    const tip = this.renderRoot.querySelector<HTMLElement>('[part="arrow"]');
    applyPanelHold(panel);
    const started = performance.now();
    const result = await this.computePanelPosition(reference, panel, tip);
    host.positionMs = performance.now() - started;
    applyPanelRelease(panel);
    if (!host.present) return;
    this.applyPosition(reference, panel, tip, result);
  }
  private applyDock(panel: HTMLElement): void {
    const [block, inline] = this.dock.split('-') as [string, string];
    panel.style.inset = 'auto';
    panel.style.setProperty(block === 'top' ? 'top' : 'bottom', '0.5rem');
    panel.style.setProperty(
      inline === 'start' ? 'inset-inline-start' : 'inset-inline-end',
      '0.5rem',
    );
  }
  private async computePanelPosition(
    reference: Parameters<FloatingLibrary['computePosition']>[0],
    panel: HTMLElement,
    tip: HTMLElement | null,
  ): Promise<Awaited<ReturnType<FloatingLibrary['computePosition']>>> {
    const { computePosition, offset, flip, shift, size, arrow, hide } =
      getFloatingLibrary() ?? (await loadFloatingLibrary());
    const padding = this.collisionPadding;
    const edge = this.safeArea ? this.safeInsets() : undefined;
    const collide = {
      padding: edge ?? padding,
      ...(this.boundaryElement() ? { boundary: this.boundaryElement() } : {}),
    };
    try {
      return await computePosition(reference, panel, {
        strategy: 'fixed',
        placement: this.placement,
        middleware: [
          offset({
            mainAxis: this.offset + (tip ? this.arrowSize / 2 : 0),
            alignmentAxis: this.alignOffset || null,
            crossAxis: this.alignOffset,
          }),
          ...(this.flip ? [flip(collide)] : []),
          ...(this.shift ? [shift(collide)] : []),
          size({
            ...collide,
            apply: ({ availableHeight }) => {
              const limit = this.maxHeight || Math.max(80, availableHeight);
              panel.style.maxBlockSize = `${limit}px`;
            },
          }),
          ...(tip ? [arrow({ element: tip, padding: 6 })] : []),
          ...(this.hideWhenDetached ? [hide()] : []),
        ],
      });
    } catch {
      // Minimal or mocked layout: fall back to the anchor point, never throw.
      const point = this.anchorPoint ?? { x: 0, y: 0 };
      return {
        x: point.x,
        y: point.y,
        placement: this.placement,
        strategy: 'fixed',
        middlewareData: {},
      };
    }
  }
  private applyPosition(
    reference: Parameters<FloatingLibrary['computePosition']>[0],
    panel: HTMLElement,
    tip: HTMLElement | null,
    result: Awaited<ReturnType<FloatingLibrary['computePosition']>>,
  ): void {
    const host = getPopoverHost(this);
    panel.style.left = `${Math.max(0, Number.isFinite(result.x) ? result.x : 0)}px`;
    panel.style.top = `${Math.max(0, Number.isFinite(result.y) ? result.y : 0)}px`;
    panel.style.visibility = result.middlewareData.hide?.referenceHidden
      ? 'hidden'
      : '';
    panel.dataset.placement = result.placement;
    host.placedAt = result.placement;
    if (tip) {
      const { x, y } = result.middlewareData.arrow ?? {};
      tip.style.left = x === undefined ? '' : `${x}px`;
      tip.style.top = y === undefined ? '' : `${y}px`;
    }
    const spot =
      this.renderRoot.querySelector<HTMLElement>('[part="spotlight"]');
    if (spot) {
      const box = reference.getBoundingClientRect();
      Object.assign(spot.style, {
        left: `${box.x - 4}px`,
        top: `${box.y - 4}px`,
        width: `${box.width + 8}px`,
        height: `${box.height + 8}px`,
      });
    }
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
