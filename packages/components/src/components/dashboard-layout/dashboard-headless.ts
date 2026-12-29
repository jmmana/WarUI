/**
 * The dashboard without markup or styles: layout state, keyboard and pointer
 * moves and the attributes each element needs, for any renderer.
 */
import {
  moveLayoutItem,
  resizeLayoutItem,
  type CollisionMode,
  type LayoutItem,
} from '@warlockcode/warui-core/dashboard/collision-modes';
import {
  computeGeometry,
  containerHeight,
  itemPixelRect,
  type GridGeometry,
} from '@warlockcode/warui-core/dashboard/grid-geometry';
import { devWarn } from '../../base/dev-warn.js';
import { getMergedProps, type DashboardProps } from './dashboard-headless-props.js';
import { handleHeadlessPointer } from './dashboard-headless-pointer.js';

export { getMergedProps, type DashboardProps };

export interface DashboardControllerOptions {
  items: readonly LayoutItem[];
  columns?: number;
  width?: number;
  rowHeight?: number;
  gap?: number;
  padding?: number;
  rtl?: boolean;
  collisionMode?: CollisionMode;
  /** False leaves out the moving and resizing handlers. */
  editable?: boolean;
  /** Called after every change of the layout, so the page draws again. */
  onChange?: (items: LayoutItem[]) => void;
}

const STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface Grab {
  id: string;
  before: LayoutItem[];
}

export class DashboardController {
  private layout: LayoutItem[];
  private grab: Grab | undefined;
  private hasContainer = false;
  private hasWarned = false;

  constructor(private readonly options: DashboardControllerOptions) {
    this.layout = options.items.map((item) => ({ ...item }));
  }

  get items(): LayoutItem[] {
    return this.layout.map((item) => ({ ...item }));
  }

  /** The panel held by the keyboard or the pointer, if any. */
  get grabbed(): string | undefined {
    return this.grab?.id;
  }

  private get geometry(): GridGeometry {
    const o = this.options;
    return computeGeometry({
      width: o.width ?? 960,
      columns: o.columns ?? 12,
      gap: o.gap ?? 8,
      rowHeight: o.rowHeight ?? 60,
      padding: o.padding ?? 0,
      rtl: o.rtl ?? false,
    });
  }

  private get editable(): boolean {
    return this.options.editable ?? true;
  }

  /** Changes the width the columns are measured on. */
  setWidth(width: number): void {
    this.options.width = width;
    this.emitChange();
  }

  move(id: string, x: number, y: number): boolean {
    const item = this.getItem(id);
    const columns = this.options.columns ?? 12;
    if (!item || item.static) return false;
    const cx = Math.min(Math.max(x, 0), columns - item.w);
    return this.apply(
      moveLayoutItem(this.layout, this.getConfig(), id, cx, Math.max(0, y)),
    );
  }

  resize(id: string, w: number, h: number): boolean {
    const item = this.getItem(id);
    if (!item || item.static) return false;
    const columns = this.options.columns ?? 12;
    const cw = Math.min(Math.max(w, 1), columns - item.x);
    return this.apply(
      resizeLayoutItem(this.layout, this.getConfig(), id, cw, Math.max(h, 1)),
    );
  }

  getContainerProps(user: DashboardProps = {}): DashboardProps {
    this.hasContainer = true;
    const height = containerHeight(this.geometry, this.layout);
    return getMergedProps(
      {
        role: 'region',
        style: { position: 'relative', height: `${height}px` },
      },
      user,
    );
  }

  /**
   * With `svg`, the position comes as `x`, `y`, `width` and `height` instead of styles.
   * Keys count only on the panel itself. Space or Enter picks it up; while a panel
   * is held, Space or Enter on any panel drops the held one where it is.
   */
  getTileProps(
    id: string,
    user: DashboardProps = {},
    { svg = false } = {},
  ): DashboardProps {
    this.handleMissingContainer();
    const item = this.getItem(id);
    if (!item) return user;
    const r = itemPixelRect(this.geometry, item);
    const place = svg
      ? { x: r.left, y: r.top, width: r.width, height: r.height }
      : {
          style: {
            position: 'absolute',
            left: `${r.left}px`,
            top: `${r.top}px`,
            width: `${r.width}px`,
            height: `${r.height}px`,
          },
        };
    return getMergedProps(
      {
        ...place,
        role: 'group',
        tabindex: 0,
        'data-id': id,
        'aria-label': item.label ?? id,
        'data-selected': this.grab?.id === id ? '' : undefined,
        'aria-disabled': item.static ? 'true' : undefined,
        onkeydown: (event: Event) => this.handleKey(event as KeyboardEvent, id),
      },
      user,
    );
  }

  /** The grip of a panel, or its resize handle with `'resize'`. */
  getHandleProps(
    id: string,
    user: DashboardProps = {},
    mode: 'move' | 'resize' = 'move',
  ): DashboardProps {
    return getMergedProps(
      {
        type: 'button',
        tabindex: -1,
        'data-drag-handle': mode,
        'aria-label': `${mode} ${this.getItem(id)?.label ?? id}`,
        onpointerdown: (event: Event) =>
          this.handlePointer(event as PointerEvent, id, mode),
      },
      user,
    );
  }

  /** Where the held panel will land; hidden while nothing is held. */
  getPlaceholderProps(user: DashboardProps = {}): DashboardProps {
    const item = this.grab && this.getItem(this.grab.id);
    if (!item) return getMergedProps({ hidden: true }, user);
    const r = itemPixelRect(this.geometry, item);
    return getMergedProps(
      {
        'aria-hidden': 'true',
        style: {
          position: 'absolute',
          left: `${r.left}px`,
          top: `${r.top}px`,
          width: `${r.width}px`,
          height: `${r.height}px`,
          'pointer-events': 'none',
        },
      },
      user,
    );
  }

  private handleMissingContainer(): void {
    if (this.hasContainer || this.hasWarned) return;
    this.hasWarned = true;
    // The container is usually asked for in the same pass, after or before.
    setTimeout(() => {
      if (!this.hasContainer)
        devWarn(
          'dashboard-layout',
          'getContainerProps() was never used; panels have no positioned parent',
        );
    });
  }

  private getConfig() {
    return {
      columns: this.options.columns ?? 12,
      collisionMode: this.options.collisionMode ?? ('push' as const),
    };
  }

  private getItem(id: string): LayoutItem | undefined {
    return this.layout.find((item) => item.id === id);
  }

  private apply(result: { items: LayoutItem[]; rejected?: unknown }): boolean {
    if (result.rejected) return false;
    this.layout = result.items;
    this.emitChange();
    return true;
  }

  private emitChange(): void {
    this.options.onChange?.(this.items);
  }

  private handleRelease(commit: boolean): void {
    if (!commit && this.grab) this.layout = this.grab.before;
    this.grab = undefined;
    this.emitChange();
  }

  private handleKey(event: KeyboardEvent, id: string): void {
    // A key typed in an input or a button of the panel is theirs.
    if (event.target !== event.currentTarget) return;
    if (!this.editable || event.defaultPrevented) return;
    const step = STEPS[event.key];
    if (event.key === ' ' || event.key === 'Enter') {
      if (this.grab) this.handleRelease(true);
      else {
        this.grab = { id, before: this.items };
        this.emitChange();
      }
    } else if (event.key === 'Escape' && this.grab) this.handleRelease(false);
    else if (step && this.grab?.id === id) {
      const item = this.getItem(id)!;
      const dx = this.options.rtl ? -step[0] : step[0];
      if (event.shiftKey) this.resize(id, item.w + dx, item.h + step[1]);
      else this.move(id, item.x + dx, item.y + step[1]);
    } else return;
    event.preventDefault();
  }

  private handlePointer(
    event: PointerEvent,
    id: string,
    mode: 'move' | 'resize',
  ): void {
    const item = this.getItem(id);
    if (!this.editable || !item || item.static || event.button !== 0) return;
    this.grab = { id, before: this.items };
    handleHeadlessPointer(event, item, mode, {
      rtl: this.options.rtl ?? false,
      geometry: () => this.geometry,
      move: (x, y) => this.move(id, x, y),
      resize: (w, h) => this.resize(id, w, h),
      release: (commit) => this.handleRelease(commit),
    });
    this.emitChange();
  }
}

/** A controller for a dashboard the page draws itself. */
export function createDashboardController(
  options: DashboardControllerOptions,
): DashboardController {
  return new DashboardController({ ...options });
}
