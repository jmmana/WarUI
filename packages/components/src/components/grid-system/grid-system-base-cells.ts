import { type WarGridSystemCell } from './grid-system-types.js';
import { getGridSystemHost } from './grid-system-host.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Private state, cell reading and measuring of the grid system. */
export abstract class GridSystemBaseCells extends WarKitElement {
  private width = 0;

  private current = 'base';

  private trackCount = 12;

  private frame = 0;

  private sizes: ResizeObserver | undefined;

  private mutations: MutationObserver | undefined;

  private payload = new Map<HTMLElement, WarGridSystemCell>();

  private spans = new Map<string, { span: number; rowSpan: number }>();

  private rects = new Map<HTMLElement, DOMRect>();

  private restored = false;

  private tip: HTMLElement | null = null;


  /** Schedules one layout pass on the next animation frame. @exception default-path */
  private schedule(): void {
    const host = getGridSystemHost(this);
    if (this.frame || !this.isConnected) return;
    if (typeof requestAnimationFrame === 'undefined') return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      host.apply();
    });
  }


  /** Maps each rendered cell element to its item data. @exception default-path */
  private bind(): void {
    const host = getGridSystemHost(this);
    const nodes = Array.from(
      this.renderRoot?.querySelectorAll<HTMLElement>('.cell') ?? [],
    );
    this.payload = new Map();
    nodes.forEach((node, index) => {
      const data = host.items[index];
      if (data) this.payload.set(node, data);
    });
  }


  // ------------------------------------------------------------- cells

  /** Lists the slotted and rendered cell elements. @exception default-path */
  private cells(): HTMLElement[] {
    const light = Array.from(this.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.slot !== 'empty',
    );
    return [
      ...light,
      ...Array.from(
        this.renderRoot?.querySelectorAll<HTMLElement>('.cell') ?? [],
      ),
    ];
  }


  /** Stays in the core because the public API reads keyOf synchronously. @exception sync-public-contract */
  private keyOf(element: HTMLElement): string {
    const data = this.payload.get(element);
    if (data) return String(data.id);
    return (
      element.dataset.key || element.id || String(this.cells().indexOf(element))
    );
  }


  /** Stays in the core because the public API reads read synchronously. @exception sync-public-contract */
  private read(element: HTMLElement, name: string): string | undefined {
    const data = this.payload.get(element);
    if (data) {
      const map: Record<string, string | number | undefined> = {
        span: data.span,
        rowSpan: data.rowSpan,
        start: data.start,
        end: data.end,
        offset: data.offset,
        area: data.area,
        order: data.order,
        hideBelow: data.hideBelow,
        showAbove: data.showAbove,
        alignSelf: data.alignSelf,
        aspectRatio: data.aspectRatio,
        tooltip: data.tooltip,
      };
      const value = map[name];
      return value === undefined ? undefined : String(value);
    }
    const kebab = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    return element.getAttribute(`data-${kebab}`) ?? undefined;
  }


  /** Stays in the core because the public API reads num synchronously. @exception sync-public-contract */
  private num(value: string | undefined): number | undefined {
    if (value === undefined || value === '') return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }


  /** Stays in the core because the public API reads rank synchronously. @exception sync-public-contract */
  private rank(name: string): number {
    const host = getGridSystemHost(this);
    if (name === 'base') return 0;
    const sorted = Object.entries(host.breakpoints).sort((a, b) => a[1] - b[1]);
    return sorted.findIndex(([key]) => key === name) + 1;
  }


  /** The grid width the breakpoints are measured against. @exception default-path */
  private measure(): number {
    const host = getGridSystemHost(this);
    if (!host.containerQuery) return globalThis.innerWidth ?? 0;
    return this.getBoundingClientRect().width || this.clientWidth;
  }
}
