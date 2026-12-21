import { getGridSystemHost } from './grid-system-host.js';
import { GridSystemBaseApi } from './grid-system-base-api.js';

/** Keyboard, pointer, focus and tooltip handling of the grid system. */
export abstract class GridSystemBaseInteraction extends GridSystemBaseApi {
  // ----------------------------------------------------------- keyboard

  /** Shows the tooltip of the cell that receives focus. @exception default-path */
  private readonly onFocusIn = (event: FocusEvent): void => {
    const host = getGridSystemHost(this);
    if (!host.tooltips) return;
    const cell = host.cells().find((c) => c.contains(event.target as Node));
    if (cell) this.showTip(cell);
  };


  private readonly onOver = (event: MouseEvent): void => {
    const host = getGridSystemHost(this);
    if (!host.tooltips) return;
    const cell = host.cells().find((c) => c.contains(event.target as Node));
    if (cell) this.showTip(cell);
  };


  private readonly onFocusOut = (): void => {
    const host = getGridSystemHost(this);
    host.tip = null;
    this.requestUpdate();
  };


  private showTip(cell: HTMLElement): void {
    const host = getGridSystemHost(this);
    const text = host.read(cell, 'tooltip');
    host.tip = text ? cell : null;
    this.requestUpdate();
  }


  private get tipText(): string {
    const host = getGridSystemHost(this);
    return host.tip ? (host.read(host.tip, 'tooltip') ?? '') : '';
  }


  private combo(event: KeyboardEvent): string {
    return `${event.altKey ? 'Alt+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.key}`;
  }


  private readonly onKey = (event: KeyboardEvent): void => {
    const host = getGridSystemHost(this);
    const list = host.cells().filter((cell) => !cell.hidden);
    const at = list.findIndex((cell) => cell.contains(event.target as Node));
    if (at < 0) return;
    const current = list[at]!;
    const combo = this.combo(event);
    const action = this.keys[combo];
    if (!action) return;
    event.preventDefault();
    const arrow = combo.replace(/^(Alt\+|Shift\+)/, '');
    if (combo.startsWith('Alt+') && host.reorderable) {
      const step = arrow === 'ArrowRight' || arrow === 'ArrowDown' ? 1 : -1;
      const all = host.cells();
      const target = list[at + step];
      if (target && this.move(all.indexOf(current), all.indexOf(target)))
        void this.updateComplete.then(() => current.focus());
      return;
    }
    if (combo.startsWith('Shift+') && host.resizableCells) {
      const key = host.keyOf(current);
      const now = this.getLayout().cells.find((c) => c.key === key)!;
      const rtl = this.direction === 'rtl';
      if (arrow === 'ArrowRight')
        this.resizeCell(key, now.span + (rtl ? -1 : 1));
      else if (arrow === 'ArrowLeft')
        this.resizeCell(key, now.span + (rtl ? 1 : -1));
      else if (arrow === 'ArrowDown')
        this.resizeCell(key, now.span, now.rowSpan + 1);
      else if (arrow === 'ArrowUp')
        this.resizeCell(key, now.span, now.rowSpan - 1);
      return;
    }
    if (combo === 'Home') list[0]?.focus();
    else if (combo === 'End') list[list.length - 1]?.focus();
    else this.neighbour(current, list, arrow)?.focus();
  };


  private neighbour(
    from: HTMLElement,
    list: HTMLElement[],
    key: string,
  ): HTMLElement | undefined {
    const here = from.getBoundingClientRect();
    const rtl = this.direction === 'rtl';
    const [dx, dy] = (
      {
        ArrowRight: [rtl ? -1 : 1, 0],
        ArrowLeft: [rtl ? 1 : -1, 0],
        ArrowDown: [0, 1],
        ArrowUp: [0, -1],
      } as Record<string, [number, number]>
    )[key] ?? [0, 0];
    let best: HTMLElement | undefined;
    let score = Infinity;
    for (const cell of list) {
      if (cell === from) continue;
      const r = cell.getBoundingClientRect();
      const mx = r.left + r.width / 2 - (here.left + here.width / 2);
      const my = r.top + r.height / 2 - (here.top + here.height / 2);
      const along = mx * dx + my * dy;
      if (along <= 0) continue;
      const value = along + Math.abs(dx ? my : mx) * 2;
      if (value < score) {
        score = value;
        best = cell;
      }
    }
    return best;
  }


  // ------------------------------------------------------------ pointer

  private edge(event: PointerEvent): HTMLElement | undefined {
    const host = getGridSystemHost(this);
    const cell = host.cells().find((c) => c.contains(event.target as Node));
    if (!cell) return undefined;
    const r = cell.getBoundingClientRect();
    const rtl = this.direction === 'rtl';
    const near = rtl ? event.clientX - r.left : r.right - event.clientX;
    return near <= 12 ? cell : undefined;
  }


  private readonly onHover = (event: PointerEvent): void => {
    const host = getGridSystemHost(this);
    if (!host.resizableCells || event.buttons) return;
    this.style.cursor = this.edge(event) ? 'ew-resize' : '';
  };


  private readonly onPointerDown = (event: PointerEvent): void => {
    const host = getGridSystemHost(this);
    if (event.button !== 0) return;
    if (host.resizableCells) {
      const cell = this.edge(event);
      if (cell) {
        this.startCellResize(event, cell);
        return;
      }
    }
    if (!host.reorderable) return;
    const list = host.cells().filter((cell) => !cell.hidden);
    const cell = list.find((c) => c.contains(event.target as Node));
    if (cell) this.startCellDrag(event, cell, list);
  };

  /** Follows the pointer to change the span of the cell whose edge was grabbed. */
  private startCellResize(event: PointerEvent, cell: HTMLElement): void {
    const host = getGridSystemHost(this);
    const key = host.keyOf(cell);
    const rtl = this.direction === 'rtl';
    const start = cell.getBoundingClientRect();
    const unit =
      (start.width + 0) /
      Math.max(1, this.getLayout().cells.find((c) => c.key === key)!.span);
    cell.setAttribute('data-resizing', '');
    const move = (e: PointerEvent) => {
      const width = rtl ? start.right - e.clientX : e.clientX - start.left;
      this.resizeCell(key, Math.max(1, Math.round(width / unit)));
    };
    const up = () => {
      cell.removeAttribute('data-resizing');
      this.ownerDocument.removeEventListener('pointermove', move);
      this.ownerDocument.removeEventListener('pointerup', up);
    };
    this.ownerDocument.addEventListener('pointermove', move);
    this.ownerDocument.addEventListener('pointerup', up);
    event.preventDefault();
  }

  /** Follows the pointer to move a cell onto the cell it is released over. */
  private startCellDrag(
    event: PointerEvent,
    cell: HTMLElement,
    list: HTMLElement[],
  ): void {
    const host = getGridSystemHost(this);
    const origin = { x: event.clientX, y: event.clientY };
    let moved = false;
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 5) {
        moved = true;
        cell.setAttribute('data-dragging', '');
      }
    };
    const up = (e: PointerEvent) => {
      this.ownerDocument.removeEventListener('pointermove', move);
      this.ownerDocument.removeEventListener('pointerup', up);
      cell.removeAttribute('data-dragging');
      if (!moved) return;
      const target = list.find((other) => {
        const r = other.getBoundingClientRect();
        return (
          other !== cell &&
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        );
      });
      const all = host.cells();
      if (target) this.move(all.indexOf(cell), all.indexOf(target));
    };
    this.ownerDocument.addEventListener('pointermove', move);
    this.ownerDocument.addEventListener('pointerup', up);
  }
}
