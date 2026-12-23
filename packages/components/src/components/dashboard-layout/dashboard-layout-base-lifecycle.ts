import type { PropertyValues } from 'lit';
import { itemPixelRect, containerHeight } from '@warlockcode/warui-core/dashboard/grid-geometry';
import type { LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import type { DashboardItem, View } from './dashboard-layout-types.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseKeyboard } from './dashboard-layout-base-keyboard.js';

/** Update lifecycle and host tokens of the dashboard layout. */
export abstract class DashboardLayoutBaseLifecycle extends DashboardLayoutBaseKeyboard {
  protected override willUpdate(changed: PropertyValues): void {
    const host = getDashboardLayoutHost(this);
    void changed;
    const focused =
      this.renderRoot?.querySelector<HTMLElement>('.tile:focus-within')
        ?.dataset['id'];
    const before = host.view?.bp.name;
    host.view = host.buildView();
    const view = host.view;
    if (before && before !== view.bp.name && focused)
      host.restoreFocus = focused;
    this.syncBreakpoint(view);
    this.syncStacking(view);
    this.syncEditMode();
  }

  /** Announces a breakpoint change and the transition that follows it. */
  private syncBreakpoint(view: View): void {
    const host = getDashboardLayoutHost(this);
    if (view.bp.name === host.lastBreakpoint) return;
    const previous = host.lastBreakpoint;
    host.lastBreakpoint = view.bp.name;
    if (!previous) return;
    const duration = this.reducedMotionActive ? 0 : host.transitionDuration;
    this.send('breakpoint-change', {
      from: previous,
      to: view.bp.name,
      columns: view.columns,
      width: this.measuredWidth,
    });
    this.send('transition-start', {
      from: previous,
      to: view.bp.name,
      duration,
    });
    this.later(
      'transition',
      () => this.send('transition-end', { to: view.bp.name }),
      duration,
    );
    this.speak(
      this.text('dashBreakpoint', {
        name: view.bp.name,
        columns: view.columns,
      }),
      'verbose',
    );
  }

  /** Dispatches the stack and panel visibility changes of the new view. */
  private syncStacking(view: View): void {
    const host = getDashboardLayoutHost(this);
    if (view.stacked !== host.lastStacked) {
      host.lastStacked = view.stacked;
      this.send('stack-change', {
        stacked: view.stacked,
        breakpoint: view.bp.name,
      });
    }
    const visible = view.items.map((p) => p.id).join(',');
    if (visible !== host.lastVisible) {
      if (host.lastVisible !== '')
        this.send('panel-visibility-change', {
          visible: view.items.map((p) => p.id),
          hidden: view.hidden.map((p) => p.id),
          breakpoint: view.bp.name,
        });
      host.lastVisible = visible;
    }
  }

  /** Dispatches and announces a change of edit mode. */
  private syncEditMode(): void {
    const host = getDashboardLayoutHost(this);
    if (host.editable === host.lastEdit) return;
    host.lastEdit = host.editable;
    this.send('edit-mode-change', { editable: host.editable });
    this.speak(this.text(host.editable ? 'dashEditOn' : 'dashEditOff'));
  }

  protected override updated(): void {
    const host = getDashboardLayoutHost(this);
    const view = host.view;
    const drag = host.drag;
    const list = drag?.preview ?? view.items;
    this.applyHostTokens(view);
    this.updateTiles(view, list);
    this.updateGuides(view);
    const holder = this.renderRoot.querySelector<HTMLElement>('.placeholder');
    if (holder && drag)
      host.place(
        holder,
        drag.target as LayoutItem & { id: string },
        view.geometry,
      );
    const grid = this.renderRoot.querySelector<HTMLElement>('.grid');
    grid?.style.setProperty(
      'block-size',
      `${containerHeight(view.geometry, list) || 0}px`,
    );
    this.focusRestoredTile();
  }

  /** Positions every tile, applies its tokens and reports a size class change. */
  private updateTiles(view: View, list: readonly DashboardItem[]): void {
    const host = getDashboardLayoutHost(this);
    for (const tile of host.tiles()) {
      const item = list.find((p) => p.id === tile.dataset['id']);
      if (!item) continue;
      host.place(tile, item, view.geometry);
      for (const [name, value] of Object.entries(item.tokens ?? {}))
        tile.style.setProperty(name, value);
      const width = itemPixelRect(view.geometry, item).width;
      const names = Object.entries(host.panelSizeClasses).sort(
        (a, b) => a[1] - b[1],
      );
      const cls =
        [...names].reverse().find(([, min]) => width >= min)?.[0] ?? '';
      tile.dataset['warSize'] = cls;
      const before = host.sizeClasses.get(item.id);
      if (before !== cls) {
        host.sizeClasses.set(item.id, cls);
        if (before !== undefined)
          this.send('panel-size-class-change', {
            id: item.id,
            from: before,
            to: cls,
          });
      }
    }
  }

  /** Sets the offset and width of every column guide from the geometry. */
  private updateGuides(view: View): void {
    this.renderRoot
      .querySelectorAll<HTMLElement>('.guides i')
      .forEach((guide, i) => {
        guide.style.setProperty(
          '--_x',
          `${view.geometry.columnOffsets[i] ?? 0}px`,
        );
        guide.style.setProperty(
          '--_w',
          `${view.geometry.columnWidths[i] ?? 0}px`,
        );
      });
  }

  /** Moves focus back to the panel that had it before a breakpoint change. */
  private focusRestoredTile(): void {
    const host = getDashboardLayoutHost(this);
    if (!host.restoreFocus) return;
    const id = host.restoreFocus;
    host.restoreFocus = '';
    const target = host.tileFor(id) ?? host.tiles()[0];
    target?.focus();
    this.send('focus-restored', {
      id: target?.dataset['id'] ?? '',
      requested: id,
    });
  }

  private hostSheet: CSSStyleSheet | undefined;


  /** Host level tokens go through a constructed stylesheet, never a style attribute. */
  private applyHostTokens(view: View): void {
    const host = getDashboardLayoutHost(this);
    const css = `:host{--war-dash-duration-reflow:${this.reducedMotionActive ? 0 : host.transitionDuration}ms;--war-dash-gap-column:${view.gap}px;--war-dash-gap-row:${view.gap}px;${Object.entries(
      host.tokens ?? {},
    )
      .filter(([k]) => /^--war-dash-[\w-]+$/.test(k))
      .map(([k, v]) => `${k}:${String(v).replace(/[;{}]/g, '')}`)
      .join(';')}}`;
    const root = this.renderRoot as ShadowRoot;
    if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in root))
      return;
    try {
      this.hostSheet ??= new CSSStyleSheet();
      this.hostSheet.replaceSync(css);
      if (!root.adoptedStyleSheets.includes(this.hostSheet))
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.hostSheet];
    } catch {
      /* styling is optional */
    }
  }
}
