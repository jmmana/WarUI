/** Virtualised mini charts for grid cells: only visible and buffered rows draw, cells are recycled. */

export interface CellChartParams {
  /** `canvas` for speed, `svg` for print and export fidelity. Default `canvas`. */
  renderer?: 'canvas' | 'svg';
  /** Draw only the rows in view plus the buffer. Default true. */
  lazy?: boolean;
  /** Reuse cell elements while scrolling. Default true. */
  recycle?: boolean;
}

export interface CellChartRender {
  rowIndex: number;
  renderer: 'canvas' | 'svg';
  /** The cell element was reused from another row. */
  recycled: boolean;
  renderCount: number;
}

export interface CellChartOptions {
  /** Values of the chart of each row. */
  values: (rowIndex: number) => number[];
  rowCount: number;
  rowHeight: number;
  /** Height of the viewport in pixels. */
  height: number;
  /** Rows kept above and below the view. Default 3. */
  buffer?: number;
  params?: CellChartParams;
  onCellChartRender?: (info: CellChartRender) => void;
}

interface Cell {
  element: HTMLElement;
  row: number;
}

/** Draws bars on a canvas; nothing happens where no 2d context exists. */
export function drawBarsOnCanvas(
  canvas: HTMLCanvasElement,
  values: readonly number[],
  color: string,
): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  const max = Math.max(1, ...values);
  const slot = canvas.width / Math.max(1, values.length);
  context.fillStyle = color;
  values.forEach((value, i) => {
    const h = (Math.max(0, value) / max) * canvas.height;
    context.fillRect(i * slot + 1, canvas.height - h, Math.max(1, slot - 2), h);
  });
}

const SVG = 'http://www.w3.org/2000/svg';

function drawBarsInSvg(
  svg: SVGSVGElement,
  values: readonly number[],
  width: number,
  height: number,
): void {
  svg.replaceChildren();
  const max = Math.max(1, ...values);
  const slot = width / Math.max(1, values.length);
  values.forEach((value, i) => {
    const h = (Math.max(0, value) / max) * height;
    const bar = document.createElementNS(SVG, 'rect');
    bar.setAttribute('x', String(i * slot + 1));
    bar.setAttribute('y', String(height - h));
    bar.setAttribute('width', String(Math.max(1, slot - 2)));
    bar.setAttribute('height', String(h));
    svg.append(bar);
  });
}

/** A scrolling list with one mini chart per row. */
export class CellChartList {
  /** Charts drawn so far, counting each redraw. */
  renderCount = 0;
  readonly element: HTMLElement;
  private readonly body: HTMLElement;
  private cells: Cell[] = [];
  private pool: HTMLElement[] = [];
  private readonly renderer: 'canvas' | 'svg';

  constructor(private readonly options: CellChartOptions) {
    this.renderer = options.params?.renderer ?? 'canvas';
    this.element = document.createElement('div');
    this.element.setAttribute('role', 'list');
    this.element.style.overflow = 'auto';
    this.element.style.position = 'relative';
    this.element.style.height = `${options.height}px`;
    this.body = document.createElement('div');
    this.body.style.height = `${options.rowCount * options.rowHeight}px`;
    this.body.style.position = 'relative';
    this.element.append(this.body);
    this.element.addEventListener('scroll', () => this.update());
    this.update();
  }

  /** First and last row that should be drawn now. */
  range(): [number, number] {
    const { rowCount, rowHeight, height, params } = this.options;
    if (params?.lazy === false) return [0, rowCount - 1];
    const buffer = this.options.buffer ?? 3;
    const first = Math.floor(this.element.scrollTop / rowHeight) - buffer;
    const last =
      Math.ceil((this.element.scrollTop + height) / rowHeight) + buffer;
    return [Math.max(0, first), Math.min(rowCount - 1, last)];
  }

  /** Cell elements that currently exist. */
  get live(): number {
    return this.cells.length;
  }

  rowOf(element: HTMLElement): number {
    return Number(element.dataset.row);
  }

  private make(): HTMLElement {
    const cell = document.createElement('div');
    cell.setAttribute('role', 'listitem');
    cell.style.position = 'absolute';
    cell.style.left = '0';
    cell.style.right = '0';
    cell.style.height = `${this.options.rowHeight}px`;
    const picture =
      this.renderer === 'canvas'
        ? document.createElement('canvas')
        : document.createElementNS(SVG, 'svg');
    picture.classList.add('cell-chart');
    cell.append(picture);
    return cell;
  }

  private draw(element: HTMLElement, row: number, recycled: boolean): void {
    element.dataset.row = String(row);
    element.style.transform = `translateY(${row * this.options.rowHeight}px)`;
    const values = this.options.values(row);
    const picture = element.firstElementChild!;
    const width = 120;
    if (picture instanceof HTMLCanvasElement) {
      picture.width = width;
      picture.height = this.options.rowHeight - 4;
      drawBarsOnCanvas(
        picture,
        values,
        getComputedStyle(element).color || 'currentcolor',
      );
    } else
      drawBarsInSvg(
        picture as SVGSVGElement,
        values,
        width,
        this.options.rowHeight - 4,
      );
    this.renderCount++;
    this.options.onCellChartRender?.({
      rowIndex: row,
      renderer: this.renderer,
      recycled,
      renderCount: this.renderCount,
    });
  }

  update(): void {
    const [first, last] = this.range();
    const recycle = this.options.params?.recycle !== false;
    const keep: Cell[] = [];
    for (const cell of this.cells) {
      if (cell.row >= first && cell.row <= last) keep.push(cell);
      else if (recycle) this.pool.push(cell.element);
      else cell.element.remove();
    }
    const have = new Set(keep.map((cell) => cell.row));
    for (let row = first; row <= last; row++) {
      if (have.has(row)) continue;
      const reused = this.pool.pop();
      const element = reused ?? this.make();
      if (!reused) this.body.append(element);
      element.hidden = false;
      this.draw(element, row, Boolean(reused));
      keep.push({ element, row });
    }
    this.pool.forEach((element) => (element.hidden = true));
    this.cells = keep;
  }

  destroy(): void {
    this.element.remove();
    this.cells = [];
    this.pool = [];
  }
}
