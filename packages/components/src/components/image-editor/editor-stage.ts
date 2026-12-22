/** The picture on screen: painting, zoom and pan, and pointer positions. */
import {
  createDiagramViewport,
  panDiagramViewport,
  zoomDiagramViewportAt,
} from '@warlockcode/warui-core/diagram/viewport';
import { frameSize } from '@warlockcode/warui-core/image-editor/geometry';
import type { EditRect } from '@warlockcode/warui-core/image-editor/state';
import type { Point } from '@warlockcode/warui-core/image-editor/geometry';
import { startPan } from '../../base/pointer-pan.js';
import type { EditorController } from './editor-controller.js';
import { createPreview, type LoadedImage } from './editor-load.js';
import {
  getContext2d,
  createCanvas,
  renderAnnotations,
  renderBase,
  type AnyCanvas,
  type RenderRequest,
} from './image-render.js';

const LIMITS = { minZoom: 0.25, maxZoom: 16 };

export class EditorStage {
  zoom = 1;
  /** Milliseconds of the last full repaint of the preview. */
  paintTime = 0;
  #pan = { x: 0, y: 0 };
  #preview: CanvasImageSource | null = null;
  #previewScale = 1;
  #base: AnyCanvas | null = null;
  #baseKey = '';
  #frame = 0;
  #observed: Element | null = null;
  #observer: ResizeObserver | null = null;

  constructor(private readonly editor: EditorController) {}

  open(image: LoadedImage): void {
    [this.#preview, this.#previewScale] = createPreview(
      image,
      this.editor.host.previewSize,
    );
    this.#baseKey = '';
    this.reset();
  }

  /** Watches the size of the stage once it is rendered. */
  connect(): void {
    const element = this.#getElement('.stage');
    if (element === this.#observed) return;
    this.#observer?.disconnect();
    this.#observed = element;
    if (!element || typeof ResizeObserver !== 'function') return;
    this.#observer = new ResizeObserver(() => this.layout());
    this.#observer.observe(element);
  }

  disconnect(): void {
    this.#observer?.disconnect();
    this.#observed = null;
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  #getElement(selector: string): HTMLElement | null {
    return this.editor.host.renderRoot.querySelector(selector);
  }

  /** What is shown: the whole frame while cropping, else the kept region. */
  get view(): EditRect {
    const { editor } = this;
    if (editor.host.tool !== 'crop') return editor.region;
    return { x: 0, y: 0, ...frameSize(editor.image!, editor.current.rotate) };
  }

  /** Repaints and places the picture on the next frame. */
  schedule(): void {
    if (this.#frame || !this.editor.image) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      this.paint();
      this.layout();
    });
  }

  paint(): void {
    const canvas = this.#getElement('canvas') as HTMLCanvasElement | null;
    const { image, current } = this.editor;
    if (!canvas || !image || !this.#preview) return;
    const started = performance.now();
    const region = this.view;
    const request: RenderRequest = {
      source: this.#preview,
      size: image,
      state: current,
      region,
      width: Math.max(1, Math.round(region.width * this.#previewScale)),
      height: Math.max(1, Math.round(region.height * this.#previewScale)),
    };
    const { rotate, straighten, flip, adjust, annotations } = current;
    const redactions = annotations.filter((a) => a.type === 'redact');
    const key = JSON.stringify([
      rotate,
      straighten,
      flip,
      adjust,
      redactions,
      region,
    ]);
    this.#base ??= createCanvas(1, 1);
    if (key !== this.#baseKey) renderBase(this.#base, request);
    this.#baseKey = key;
    canvas.width = request.width;
    canvas.height = request.height;
    getContext2d(canvas).drawImage(this.#base, 0, 0);
    renderAnnotations(canvas, request);
    this.paintTime = performance.now() - started;
  }

  /** CSS pixels per frame pixel when the view fits the stage. */
  #computeFit(stage: HTMLElement, view: EditRect): number {
    const margin = 24;
    return Math.max(
      0.001,
      Math.min(
        (stage.clientWidth - margin) / view.width,
        (stage.clientHeight - margin) / view.height,
      ),
    );
  }

  /** Sizes and places the sheet that holds the picture and its marks. */
  layout(): void {
    const stage = this.#getElement('.stage');
    const sheet = this.#getElement('.sheet');
    if (!stage || !sheet || !this.editor.image) return;
    const view = this.view;
    const scale = this.#computeFit(stage, view) * this.zoom;
    const width = view.width * scale;
    const height = view.height * scale;
    sheet.style.width = `${width}px`;
    sheet.style.height = `${height}px`;
    sheet.style.left = `${(stage.clientWidth - width) / 2 + this.#pan.x}px`;
    sheet.style.top = `${(stage.clientHeight - height) / 2 + this.#pan.y}px`;
  }

  /** Multiplies the zoom, keeping `anchor` (from the stage centre) still. */
  zoomBy(factor: number, anchor: Point = [0, 0]): void {
    const viewport = {
      ...createDiagramViewport(0, 0, this.zoom),
      ...this.#pan,
    };
    const next = zoomDiagramViewportAt(
      viewport,
      this.zoom * factor,
      { x: anchor[0], y: anchor[1] },
      LIMITS,
    );
    this.zoom = next.zoom;
    this.#pan = { x: next.x, y: next.y };
    this.layout();
    this.editor.announce('imageEditorZoomed', {
      percent: Math.round(this.zoom * 100),
    });
  }

  panBy(x: number, y: number): void {
    const viewport = { ...createDiagramViewport(0, 0, 1), ...this.#pan };
    const next = panDiagramViewport(viewport, { x, y });
    this.#pan = { x: next.x, y: next.y };
    this.layout();
  }

  /** Back to the whole view. */
  reset(): void {
    this.zoom = 1;
    this.#pan = { x: 0, y: 0 };
    this.#baseKey = '';
  }

  /** A position on the screen, from the centre of the stage. */
  anchorOf(x: number, y: number): Point {
    const box = this.#getElement('.stage')!.getBoundingClientRect();
    return [x - box.left - box.width / 2, y - box.top - box.height / 2];
  }

  /** The frame point under a position on the screen. */
  framePoint(event: { clientX: number; clientY: number }): Point {
    const box = this.#getElement('.sheet')!.getBoundingClientRect();
    const view = this.view;
    return [
      view.x + ((event.clientX - box.left) / (box.width || 1)) * view.width,
      view.y + ((event.clientY - box.top) / (box.height || 1)) * view.height,
    ];
  }

  /** Frame pixels per CSS pixel. */
  get unit(): number {
    const box = this.#getElement('.sheet')!.getBoundingClientRect();
    return this.view.width / (box.width || this.view.width);
  }

  /** Follows a drag, giving how far it went in frame pixels. */
  drag(
    event: PointerEvent,
    move: (dx: number, dy: number, at: Point) => void,
    end: (cancelled: boolean) => void,
  ): void {
    const unit = this.unit;
    const start = this.framePoint(event);
    event.preventDefault();
    let isOver = false;
    startPan(event, [0, 0], ([x, y]) => {
      if (isOver) return;
      move(x * unit, y * unit, [start[0] + x * unit, start[1] + y * unit]);
    });
    // The shared helper does not say when the gesture ends.
    const stop = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      isOver = true;
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      end(e.type === 'pointercancel');
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }
}
