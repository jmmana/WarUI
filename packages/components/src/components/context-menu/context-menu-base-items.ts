import type * as Activation from './features/activation.js';
import type * as Diagnostics from './features/diagnostics.js';
import type { ContextMenuContrastRow } from './context-menu-contrast.js';
import { featureModule, loadFeature } from '../../base/features.js';
import { getContextMenuHost } from './context-menu-host.js';
import { ContextMenuBaseTriggers } from './context-menu-base-triggers.js';

/** Opening, validating, listing and activating the items of the context menu. */
export abstract class ContextMenuBaseItems extends ContextMenuBaseTriggers {
  /**
   * Contrast of the labels, hints, borders and dividers as rendered now. Needs the panel to be
   * rendered; text needs 4.5:1 and non-text needs 3:1 (WCAG 1.4.3 and 1.4.11).
   */
  async contrastReport(): Promise<ContextMenuContrastRow[]> {
    return (
      (await loadFeature<typeof Diagnostics>(this, 'diagnostics'))
        ?.contrastReport(this) ?? []
    );
  }

  /** Opens at viewport coordinates with optional data for the actions. */
  async openAt(x: number, y: number, data?: unknown): Promise<boolean> {
    const feature =
      featureModule<typeof Activation>(this, 'activation') ??
      (await loadFeature<typeof Activation>(this, 'activation'));
    const host = getContextMenuHost(this);
    return feature?.handleOpenAt(host, x, y, data) ?? false;
  }

  /** Opens next to an element. */
  openForElement(element: Element): Promise<boolean> {
    const host = getContextMenuHost(this);
    host.capture(element);
    this.anchorPoint = undefined;
    this.anchor = element;
    return this.show('api');
  }

  /** Problems that would leave an item without a usable name or identity. */
  async validate(): Promise<string[]> {
    return (
      (await loadFeature<typeof Diagnostics>(this, 'diagnostics'))?.validate(
        this,
      ) ?? []
    );
  }
}
