/** A mark on every panel that something keeps from moving or resizing, in edit mode. */
import type { ReactiveController } from 'lit';
import type { DashboardItem } from './dashboard-layout-types.js';
import { getSpeaker } from './dashboard-editing-messages.js';
import { createShadowSheet } from './dashboard-editing-sheet.js';
import { styles } from './dashboard-editing-indicator-styles.js';
import type {
  DashboardEditingOptions,
  DashboardLockIndicator,
  DashboardLockKind,
} from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const ICONS: Record<DashboardLockKind, string> = {
  static: '\u{1F4CC}',
  locked: '\u{1F512}',
  position: '\u21F9',
  size: '\u2922',
};
const KEYS: Record<DashboardLockKind, string> = {
  static: 'dashLockStatic',
  locked: 'dashLockLocked',
  position: 'dashLockPosition',
  size: 'dashLockSize',
};

/** What keeps this panel where it is; `static` and `locked` say all of it. */
export function getLockKinds(
  panel: DashboardItem,
  defaults: NonNullable<DashboardEditingOptions['defaults']>,
): DashboardLockKind[] {
  if (panel.static) return ['static'];
  if (panel.locked) return ['locked'];
  const kinds: DashboardLockKind[] = [];
  if ((panel.draggable ?? defaults.draggable) === false) kinds.push('position');
  if ((panel.resizable ?? defaults.resizable) === false) kinds.push('size');
  return kinds;
}

class LockIndicator implements ReactiveController {
  private readonly sheet;
  private readonly badges = new Map<string, HTMLElement>();

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly indicator: DashboardLockIndicator,
    private readonly options: DashboardEditingOptions,
  ) {
    this.sheet = createShadowSheet(host, styles);
    host.addController(this);
  }

  hostUpdated(): void {
    this.sheet.sync();
    const root = this.host.shadowRoot!;
    const { style = 'badge' } = this.indicator;
    this.host.toggleAttribute('data-lock-indicator', true);
    const isShown = this.host.mode === 'edit' && style !== 'none';
    const panels = new Map(this.host.getLayout().map((p) => [p.id, p]));
    for (const tile of root.querySelectorAll<HTMLElement>('.tile')) {
      const panel = isShown ? panels.get(tile.dataset['id']!) : undefined;
      this.syncTile(tile, panel);
    }
  }

  close(): void {
    this.host.removeController(this);
    for (const tile of this.host.shadowRoot!.querySelectorAll<HTMLElement>(
      '.tile',
    ))
      this.syncTile(tile, undefined);
    this.host.removeAttribute('data-lock-indicator');
    this.sheet.close();
  }

  private syncTile(tile: HTMLElement, panel: DashboardItem | undefined): void {
    const id = tile.dataset['id']!;
    const kinds = panel ? getLockKinds(panel, this.options.defaults ?? {}) : [];
    const content = kinds.length ? this.getContent(panel!, kinds) : null;
    let badge = this.badges.get(id);
    if (content === null) {
      badge?.remove();
      this.badges.delete(id);
      tile.removeAttribute('data-lock-kinds');
      tile.removeAttribute('data-lock-style');
      tile.removeAttribute('data-lock-at');
      return;
    }
    if (badge?.parentElement !== tile) {
      badge = this.host.ownerDocument.createElement('span');
      badge.className = 'war-lock-badge';
      badge.setAttribute('part', 'lock-indicator');
      badge.tabIndex = 0;
      badge.setAttribute('role', 'img');
      this.badges.set(id, badge);
      tile.append(badge);
    }
    tile.setAttribute('data-lock-kinds', kinds.join(' '));
    tile.setAttribute('data-lock-style', this.indicator.style ?? 'badge');
    tile.setAttribute(
      'data-lock-at',
      this.indicator.position ?? 'bottom-start',
    );
    this.setContent(badge, kinds, content);
  }

  /** The default icons, or what `render` gives; null for no mark at all. */
  private getContent(
    panel: DashboardItem,
    kinds: DashboardLockKind[],
  ): Node | string | null {
    if (this.indicator.render) return this.indicator.render(panel, kinds);
    return kinds.map((kind) => ICONS[kind]).join(' ');
  }

  private setContent(
    badge: HTMLElement,
    kinds: DashboardLockKind[],
    content: Node | string,
  ): void {
    const speaker = getSpeaker(this.host);
    const label = kinds.map((kind) => speaker.text(KEYS[kind])).join('. ');
    // Unchanged content stays, so focus and a tooltip survive a redraw.
    const key = `${label}|${typeof content === 'string' ? content : content.textContent}`;
    if (badge.dataset['key'] === key) return;
    badge.dataset['key'] = key;
    badge.setAttribute('aria-label', label);
    const tip = this.host.ownerDocument.createElement('span');
    tip.className = 'war-lock-tip';
    tip.setAttribute('aria-hidden', 'true');
    tip.textContent = label;
    badge.replaceChildren(content, tip);
  }
}

/** Creates the lock indicator of a dashboard. */
export function createLockIndicator(
  host: WarDashboardLayout,
  indicator: DashboardLockIndicator,
  options: DashboardEditingOptions,
): { close(): void } {
  return new LockIndicator(host, indicator, options);
}
