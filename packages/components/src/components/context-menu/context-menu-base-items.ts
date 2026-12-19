import type * as Diagnostics from './features/diagnostics.js';
import type { WarContextMenuItem } from './context-menu-types.js';
import type { ContextMenuContrastRow } from './context-menu-contrast.js';
import { loadFeature } from '../../base/features.js';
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
    const host = getContextMenuHost(this);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      console.warn(`war-context-menu: invalid coordinates ${x}, ${y}`);
      return false;
    }
    if (data !== undefined) {
      host.contextData = data;
      if (host.contextItems) host.items = host.contextItems(data);
    }
    this.anchorPoint = { x, y };
    const open = await this.show('api');
    await this.reposition();
    return open;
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

  private async run(
    item: WarContextMenuItem,
    action: ((context: unknown) => unknown) | undefined,
    context: unknown,
  ): Promise<boolean> {
    try {
      await action?.(context);
      return true;
    } catch (error) {
      this.fire('action-error', { id: item.id, error: String(error) });
      return false;
    }
  }
}
