/** The picture of the map: placing topics, drawing branches, pan and zoom. */
import { getBranchColor } from '@warlockcode/warui-core/mind-map/colors';
import {
  getBranchPath,
  layoutMindMap,
  type MindMapBox,
  type MindMapPlacement,
} from '@warlockcode/warui-core/mind-map/layout';
import type { MindMapBase } from './mind-map-base.js';

/** The first view never shrinks the text below this. */
const READABLE_ZOOM = 0.7;
const SVG = 'http://www.w3.org/2000/svg';

/** `value` kept between two limits. */
export const computeClamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

export class MapCanvas {
  x = 0;
  y = 0;
  zoom = 1;
  placement: MindMapPlacement | undefined;
  /** The topic that should not move on screen at the next placing. */
  anchor = '';
  /** True once the user moved or zoomed the view. */
  isMoved = false;
  #layout = '';

  constructor(private readonly host: MindMapBase) {}

  #getElement<T extends Element = HTMLElement>(selector: string): T | null {
    return this.host.renderRoot.querySelector<T>(selector);
  }

  /** The topic elements by id. */
  #getElements(): Map<string, HTMLElement> {
    const all = this.host.renderRoot.querySelectorAll<HTMLElement>('.topic');
    return new Map([...all].map((element) => [element.dataset.id!, element]));
  }

  /** Measures the topics, places them and draws the branches. */
  place(): void {
    const world = this.#getElement('.world');
    const elements = this.#getElements();
    const sizes = new Map(
      [...elements].map(([id, el]) => [
        id,
        { width: el.offsetWidth, height: el.offsetHeight },
      ]),
    );
    // Hidden or without a layout engine: placed when the size is known.
    if (!world || ![...sizes.values()].some((size) => size.width)) return;
    const isRtl = getComputedStyle(this.host).direction === 'rtl';
    const before = this.placement?.boxes.get(this.anchor);
    this.placement = layoutMindMap(this.host.root, {
      layout: this.host.layout,
      isRtl,
      getSize: (id) => sizes.get(id) ?? { width: 0, height: 0 },
    });
    this.#applyPlacement(world, elements);
    this.#syncView(before, `${this.host.layout} ${isRtl}`);
  }

  /** Writes the placement to the topics and the branch drawing. */
  #applyPlacement(
    world: HTMLElement,
    elements: Map<string, HTMLElement>,
  ): void {
    const { boxes, width, height } = this.placement!;
    const paths: SVGPathElement[] = [];
    for (const [id, box] of boxes) {
      const element = elements.get(id)!;
      const color = box.color ?? getBranchColor(box.branch);
      element.style.left = `${box.x}px`;
      element.style.top = `${box.y}px`;
      element.style.setProperty('--branch', color);
      element.dataset.side = box.side;
      const parent = box.parentId ? boxes.get(box.parentId) : undefined;
      if (!parent) continue;
      const path = this.host.ownerDocument.createElementNS(SVG, 'path');
      path.setAttribute('d', getBranchPath(parent, box));
      path.setAttribute('part', 'branch');
      path.style.stroke = color;
      path.dataset.depth = String(box.depth);
      paths.push(path);
    }
    const svg = this.#getElement<SVGSVGElement>('.branches')!;
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.replaceChildren(...paths);
    world.classList.add('placed');
  }

  /** After placing: the first view, or the same spot under the anchor topic. */
  #syncView(before: MindMapBox | undefined, layout: string): void {
    const after = this.placement!.boxes.get(this.anchor);
    if (this.#layout !== layout) {
      this.#layout = layout;
      this.reset();
      return;
    }
    if (before && after) {
      this.x += (before.x - after.x) * this.zoom;
      this.y += (before.y - after.y) * this.zoom;
    }
    this.transform();
  }

  getViewSize(): { width: number; height: number } {
    const view = this.#getElement('.viewport');
    return { width: view?.clientWidth ?? 0, height: view?.clientHeight ?? 0 };
  }

  /** The first view: everything when it stays readable, else the central topic. */
  reset(): void {
    const view = this.getViewSize();
    if (!this.placement || !view.width) {
      this.#layout = '';
      return;
    }
    const { width, height, boxes } = this.placement;
    this.zoom = computeClamp(
      Math.min(view.width / width, view.height / height),
      READABLE_ZOOM,
      1,
    );
    const root = boxes.get(this.host.root.id)!;
    const place = (
      room: number,
      size: number,
      start: number,
      length: number,
    ): number => {
      if (size * this.zoom <= room) return (room - size * this.zoom) / 2;
      const centred = room / 2 - (start + length / 2) * this.zoom;
      return computeClamp(centred, room - size * this.zoom, 0);
    };
    this.x = place(view.width, width, root.x, root.width);
    this.y = place(view.height, height, root.y, root.height);
    this.isMoved = false;
    this.transform();
  }

  /** Applies pan and zoom to the drawing. */
  transform(): void {
    const world = this.#getElement('.world');
    if (world)
      world.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.zoom})`;
  }
}
