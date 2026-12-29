/**
 * Settings of a panel that exist only in edit mode. They are added beside the
 * content, which is never touched: what is typed in it and its focus stay.
 */
import type { ReactiveController } from 'lit';
import type { DashboardItem } from './dashboard-layout-types.js';
import type { DashboardEditingOptions } from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

type Render = NonNullable<DashboardEditingOptions['renderEditContent']>;

class EditContent implements ReactiveController {
  private readonly strips = new Map<string, HTMLElement>();

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly render: Render | undefined,
  ) {
    host.addController(this);
  }

  hostUpdated(): void {
    const panels = this.host.mode === 'edit' ? this.host.getLayout() : [];
    const kept = new Set(panels.map((panel) => panel.id));
    for (const [id, strip] of this.strips)
      if (!kept.has(id)) this.closeStrip(id, strip);
    for (const panel of panels) this.syncStrip(panel);
  }

  close(): void {
    this.host.removeController(this);
    for (const [id, strip] of this.strips) this.closeStrip(id, strip);
  }

  /** Made once per panel and edit session, so what is typed in it stays. */
  private syncStrip(panel: DashboardItem): void {
    const body = this.host.shadowRoot!.querySelector(
      `.tile[data-id="${CSS.escape(panel.id)}"] .body`,
    );
    if (!body) return;
    let strip = this.strips.get(panel.id);
    if (!strip) {
      const content = panel.renderEditContent
        ? panel.renderEditContent(panel)
        : this.render?.(panel);
      if (content === undefined || content === null) return;
      strip = this.host.ownerDocument.createElement('div');
      strip.slot = `edit-${panel.id}`;
      strip.className = 'war-edit-content';
      strip.append(content);
      this.strips.set(panel.id, strip);
      this.host.append(strip);
    }
    const name = `edit-${panel.id}`;
    if ([...body.querySelectorAll('slot')].some((slot) => slot.name === name))
      return;
    const slot = this.host.ownerDocument.createElement('slot');
    slot.name = name;
    body.append(slot);
  }

  private closeStrip(id: string, strip: HTMLElement): void {
    strip.remove();
    this.strips.delete(id);
    this.host.shadowRoot
      ?.querySelector(`slot[name="${CSS.escape(`edit-${id}`)}"]`)
      ?.remove();
  }
}

/** Creates the edit-only content of a dashboard. */
export function createEditContent(
  host: WarDashboardLayout,
  render: Render | undefined,
): { close(): void } {
  return new EditContent(host, render);
}
