import { LitElement } from 'lit';

import type * as Pointer from './features/pointer.js';
import { num } from './dashboard-layout-values.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/**
 * @tag war-dashboard-widget
 *
 * A panel of a dashboard, declared in markup. The attributes give its place on
 * the grid and the children are its content.
 */
export class WarDashboardWidget extends LitElement {
  static readonly suffix = 'dashboard-widget';
  static observedAttributes = [
    'widget-id',
    'x',
    'y',
    'w',
    'h',
    'heading',
    'static',
    'locked',
    'min-w',
    'max-w',
    'min-h',
    'max-h',
    'visible-at',
    'hidden-at',
    'stack-priority',
  ];

  /** The panel this element declares. */
  get item(): DashboardItem {
    const read = (name: string) => num(this.getAttribute(name));
    const list = (name: string) =>
      this.getAttribute(name)
        ?.split(/[\s,]+/)
        .filter(Boolean);
    const item: DashboardItem = {
      id: this.getAttribute('widget-id') ?? this.id,
      x: Math.max(0, read('x') ?? 0),
      y: Math.max(0, read('y') ?? 0),
      w: Math.max(1, read('w') ?? 3),
      h: Math.max(1, read('h') ?? 2),
      title: this.getAttribute('heading') ?? undefined,
      static: this.hasAttribute('static') || undefined,
      locked: this.hasAttribute('locked') || undefined,
      minW: read('min-w'),
      maxW: read('max-w'),
      minH: read('min-h'),
      maxH: read('max-h'),
      visibleAt: list('visible-at'),
      hiddenAt: list('hidden-at'),
      stackPriority: read('stack-priority'),
    };
    for (const key of Object.keys(item) as (keyof DashboardItem)[])
      if (item[key] === undefined) delete item[key];
    return item;
  }

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override attributeChangedCallback(): void {
    this.parentElement?.dispatchEvent(new CustomEvent('war-widget-update'));
  }
}
