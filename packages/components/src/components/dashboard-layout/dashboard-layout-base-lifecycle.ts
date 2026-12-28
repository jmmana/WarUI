import type { PropertyValues } from 'lit';
import {
  itemPixelRect,
  containerHeight,
  computeGeometry,
} from '@warlockcode/warui-core/dashboard/grid-geometry';
import type { LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import type { DashboardItem, View } from './dashboard-layout-types.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { devWarn } from '../../base/dev-warn.js';
import { applyPartHooks } from './dashboard-layout-hooks.js';
import { DashboardLayoutBaseKeyboard } from './dashboard-layout-base-keyboard.js';

/** Update lifecycle and host tokens of the dashboard layout. */
export abstract class DashboardLayoutBaseLifecycle extends DashboardLayoutBaseKeyboard {
  protected override willUpdate(changed: PropertyValues): void {
    const host = getDashboardLayoutHost(this);
    if (this.hasUpdated && changed.has('density'))
      this.send('density-change', {
        density: this.density,
        previous: changed.get('density') as unknown,
      });
    const focused =
      this.renderRoot?.querySelector<HTMLElement>('.tile:focus-within')
        ?.dataset['id'];
    const before = host.view?.bp.name;
    host.view = this.getTokenView(host.buildView());
    const view = host.view;
    if (before && before !== view.bp.name && focused)
      host.restoreFocus = focused;
    this.syncBreakpoint(view);
    this.syncStacking(view);
    this.syncEditMode();
  }

  /** A spacing the page sets through a token, resolved to pixels. */
  private getTokenPixels(property: string): number | undefined {
    const style = this.ownerDocument.defaultView?.getComputedStyle(this);
    const value = Number.parseFloat(style?.getPropertyValue(property) ?? '');
    return Number.isNaN(value) ? undefined : value;
  }

  /** The gaps the page sets through tokens; none when `gap` is set. */
  private getTokenGaps(): { x: number; y: number } | undefined {
    if (getDashboardLayoutHost(this).gapSet !== undefined) return undefined;
    const x = this.getTokenPixels('column-gap');
    const y = this.getTokenPixels('row-gap');
    if (x === undefined && y === undefined) return undefined;
    return { x: x ?? 8, y: y ?? 8 };
  }

  /** The view with its panels laid out on the spacing the page sets through tokens; `padding`, when set, wins. */
  private getTokenView(view: View): View {
    const host = getDashboardLayoutHost(this);
    const tokens = this.getTokenGaps();
    const padding =
      host.paddingSet ?? this.getTokenPixels('shape-margin') ?? 0;
    if (!tokens && padding === host.padding) return view;
    const geometry = computeGeometry({
      width: Math.max(1, this.measuredWidth),
      columns: view.columns,
      gap: view.gap,
      gapX: tokens?.x ?? view.gap,
      gapY: tokens?.y ?? view.gap,
      rowHeight: view.rowHeight,
      padding,
      rtl: this.direction === 'rtl',
    });
    return { ...view, geometry };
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
    applyPartHooks(this.renderRoot, getDashboardLayoutHost(this).partClass);
    this.applyTokenGaps(view);
  }

  private readonly tileTokens = new WeakMap<HTMLElement, string[]>();

  /** Sets the tokens of a panel and removes the ones it no longer has; a value that could load something is refused. */
  private applyTileTokens(
    tile: HTMLElement,
    tokens: Record<string, string> = {},
  ): void {
    const strict = getDashboardLayoutHost(this).strictTokens;
    const allowed = Object.entries(tokens).filter(([name, value]) => {
      const ok =
        !/url\(|expression\(/i.test(String(value)) &&
        (!strict || name.startsWith('--war-dash-'));
      if (!ok)
        devWarn('dashboard-layout', `the panel token ${name} is ignored`);
      return ok;
    });
    const names = allowed.map(([name]) => name);
    for (const name of this.tileTokens.get(tile) ?? [])
      if (!names.includes(name)) tile.style.removeProperty(name);
    for (const [name, value] of allowed) tile.style.setProperty(name, value);
    this.tileTokens.set(tile, names);
  }

  /** Positions every tile, applies its tokens and reports a size class change. */
  private updateTiles(view: View, list: readonly DashboardItem[]): void {
    const host = getDashboardLayoutHost(this);
    for (const tile of host.tiles()) {
      const item = list.find((p) => p.id === tile.dataset['id']);
      if (!item) continue;
      host.place(tile, item, view.geometry);
      this.applyTileTokens(tile, item.tokens);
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

  /** Moves focus back to the panel that had it before a breakpoint change. */
  private focusRestoredTile(): void {
    const host = getDashboardLayoutHost(this);
    // A keyboard move that changes the reading order moves the node, which drops its focus.
    const held = host.drag?.keyboard && host.tileFor(host.drag.id);
    if (held && !held.matches(':focus-within')) held.focus();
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

  /** The `tokens` of the element, then what `gap` and `transitionDuration` set, which wins. */
  private getHostDeclarations(view: View): string {
    const host = getDashboardLayoutHost(this);
    const declarations = Object.entries(host.tokens ?? {})
      .filter(([k]) => /^--war-dash-[\w-]+$/.test(k))
      .map(([k, v]) => `${k}:${String(v).replace(/[;{}]/g, '')}`);
    if (host.gapSet !== undefined)
      declarations.push(
        `--war-dash-gap-column:${view.gap}px!important`,
        `--war-dash-gap-row:${view.gap}px!important`,
      );
    if (this.reducedMotionActive)
      declarations.push('--war-dash-duration-reflow:0ms');
    else if (host.durationSet !== undefined)
      declarations.push(
        `--war-dash-duration-reflow:${host.durationSet}ms!important`,
      );
    return declarations.join(';');
  }

  /** Lays the panels out again when a token applied by this update changed the gaps. */
  private applyTokenGaps(view: View): void {
    const gaps = this.getTokenGaps();
    const { gapX, gapY } = view.geometry;
    if (gaps && (gaps.x !== gapX || gaps.y !== gapY)) this.requestUpdate();
  }

  /** Host level tokens go through a constructed stylesheet, never a style attribute. */
  private applyHostTokens(view: View): void {
    const css = `:host{${this.getHostDeclarations(view)}}`;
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
