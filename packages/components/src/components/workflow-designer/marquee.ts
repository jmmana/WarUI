/** Selecting by drawing a rectangle on the empty canvas. */
import { createCanvasModel } from './canvas-model.js';
import { getSelectableIds } from './lock.js';
import { computeBox, getCovered } from './marquee-hits.js';
import { getSelected } from './selection-state.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

type Point = { x: number; y: number };

type Canvas = HTMLElement & {
  clientToModel(point: Point): Point | null;
  panBy(x: number, y: number): void;
};

/** How far the canvas moves at a time while the pointer is past its edge. */
const PAN_STEP = 12;

const BUSY = '.card, .diagram-node, .diagram-connector, .link, button, input';

/** True when a drag from here draws a rectangle. */
function isStart(host: WarWorkflowDesigner, event: PointerEvent): boolean {
  const { marquee, panOnDrag, marqueeModifier = 'shift' } = host.options;
  if (!marquee || event.button !== 0) return false;
  if (panOnDrag === true && !event[`${marqueeModifier}Key`]) return false;
  const path = event.composedPath() as Element[];
  return (
    path.some((node) => node.localName === 'war-diagram') &&
    path.some((node) => node.localName === 'svg') &&
    !path.some(
      (node) =>
        node.matches?.(BUSY) ||
        node.getAttribute?.('class')?.includes('minimap'),
    )
  );
}

/** One rectangle, from the press until the release. */
class Marquee {
  #end: Point;
  #isDrawing = false;
  #timer: number | undefined;
  readonly #origin: Point;
  readonly #view: Window;
  readonly #box: HTMLElement;

  constructor(
    private readonly host: WarWorkflowDesigner,
    private readonly canvas: Canvas,
    private readonly start: PointerEvent,
    private readonly closed: () => void,
  ) {
    this.#end = { x: start.clientX, y: start.clientY };
    this.#origin = canvas.clientToModel(this.#end)!;
    this.#view = host.ownerDocument.defaultView!;
    this.#box = host.ownerDocument.createElement('div');
    this.#box.className = 'marquee';
    this.#box.setAttribute('aria-hidden', 'true');
    this.#view.addEventListener('pointermove', this.#handleMove);
    this.#view.addEventListener('pointerup', this.#handleRelease);
    this.#view.addEventListener('pointercancel', this.close);
    this.#view.addEventListener('keydown', this.#handleKey, true);
  }

  close = (): void => {
    this.#view.removeEventListener('pointermove', this.#handleMove);
    this.#view.removeEventListener('pointerup', this.#handleRelease);
    this.#view.removeEventListener('pointercancel', this.close);
    this.#view.removeEventListener('keydown', this.#handleKey, true);
    this.#view.clearInterval(this.#timer);
    this.#box.remove();
    this.#setCovered([]);
    this.closed();
  };

  /** Escape drops the rectangle and leaves the selection as it was. */
  #handleKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.#isDrawing) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.close();
  };

  /** The rectangle in diagram units and what it covers now. */
  #getResult() {
    const to = this.canvas.clientToModel(this.#end)!;
    const rect = computeBox(this.#origin, to);
    const { model } = createCanvasModel(this.host, this.host.getText);
    const lines =
      this.host.options.marqueeEdges === false
        ? []
        : this.canvas.shadowRoot!.querySelectorAll('.diagram-connector');
    const contain = this.host.options.marqueeMode === 'contain';
    const covered = getCovered(rect, model, lines, contain);
    const { flow, options } = this.host;
    return { rect, ids: getSelectableIds(flow, options, covered) };
  }

  #setCovered(ids: readonly string[]): void {
    for (const card of this.host.renderRoot.querySelectorAll<HTMLElement>(
      '.card',
    ))
      card.toggleAttribute('data-covered', ids.includes(card.dataset.place!));
  }

  /** Draws from where the press is on the diagram now, which panning moves. */
  #renderBox(): void {
    const main = this.host.renderRoot.querySelector<HTMLElement>('.main')!;
    const zero = this.canvas.clientToModel({ x: 0, y: 0 })!;
    const scale =
      (this.canvas.clientToModel({ x: 100, y: 0 })!.x - zero.x) / 100;
    const from = {
      x: (this.#origin.x - zero.x) / scale,
      y: (this.#origin.y - zero.y) / scale,
    };
    const { x, y, width, height } = computeBox(from, this.#end);
    const base = main.getBoundingClientRect();
    Object.assign(this.#box.style, {
      left: `${x - base.left}px`,
      top: `${y - base.top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    if (!this.#box.isConnected) main.append(this.#box);
    this.#setCovered(this.#getResult().ids);
  }

  /** Moves the canvas while the pointer is past one of its edges. */
  #handlePan = (): void => {
    const edge = this.canvas.getBoundingClientRect();
    const past = (at: number, low: number, high: number) =>
      at < low ? PAN_STEP : at > high ? -PAN_STEP : 0;
    const x = past(this.#end.x, edge.left, edge.right);
    const y = past(this.#end.y, edge.top, edge.bottom);
    if (!x && !y) return;
    this.canvas.panBy(x, y);
    this.#renderBox();
  };

  #handleMove = (event: PointerEvent): void => {
    if (event.pointerId !== this.start.pointerId) return;
    this.#end = { x: event.clientX, y: event.clientY };
    if (!this.#isDrawing) {
      const threshold = this.host.options.dragThreshold ?? 4;
      const x = event.clientX - this.start.clientX;
      const y = event.clientY - this.start.clientY;
      if (Math.hypot(x, y) <= threshold) return;
      this.#isDrawing = true;
      this.host.notify('marquee-start', { ...this.#origin });
      this.#timer = this.#view.setInterval(this.#handlePan, 40);
    }
    this.#renderBox();
  };

  #handleRelease = (event: PointerEvent): void => {
    if (event.pointerId !== this.start.pointerId) return;
    const result = this.#isDrawing ? this.#getResult() : undefined;
    this.close();
    const key = this.host.options.marqueeModifier ?? 'shift';
    const isAdding = event[`${key}Key`] || this.start[`${key}Key`];
    // Under the threshold the gesture is a click on the empty canvas.
    if (!result) {
      if (!isAdding && this.host.options.clearOnCanvasClick !== false)
        this.host.choose([]);
      return;
    }
    const kept = isAdding ? getSelected(this.host) : [];
    this.host.choose([...kept, ...result.ids]);
    this.host.notify('marquee-end', result);
  };
}

/** Starts a rectangle on a press on the empty canvas; returns the disposer. */
export function createMarqueeListener(host: WarWorkflowDesigner): () => void {
  let current: Marquee | undefined;
  const press = (event: Event) => {
    const pointer = event as PointerEvent;
    if (current || !isStart(host, pointer)) return;
    const canvas = host.renderRoot.querySelector<Canvas>('war-diagram')!;
    // The canvas must not move under the rectangle.
    pointer.stopPropagation();
    pointer.preventDefault();
    current = new Marquee(host, canvas, pointer, () => (current = undefined));
  };
  const root = host.shadowRoot!;
  root.addEventListener('pointerdown', press, true);
  return () => {
    current?.close();
    root.removeEventListener('pointerdown', press, true);
  };
}
