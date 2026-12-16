import { css, svg, type TemplateResult } from 'lit';
import { DiagramPortController, type DiagramPortOptions } from './port-controller.js';
import {
  alignmentGuides,
  angleToPoint,
  handleHitSize,
  handleLabel,
  handlePoint,
  lassoSelect,
  marqueeSelect,
  normalizeRect,
  RESIZE_HANDLES,
  resizeRect,
  simplifyLasso,
  snapAngle,
  transformGroup,
  unionRect,
  type AlignGuide,
  type ResizeHandle,
  type TPoint,
  type TRect,
} from '@warlockcode/warui-core/diagram/transform';
import { type DiagramNode } from '@warlockcode/warui-core/diagram/model';

/** Options of direct manipulation; all off by default. */
export interface DiagramTransformOptions {
  /** Empty-canvas drag: pan (default), rubber-band rectangle or freeform lasso. */
  tool?: 'pointer' | 'marquee' | 'lasso';
  marqueeMode?: 'intersect' | 'contain';
  handles?: boolean;
  rotate?: boolean;
  keepAspect?: boolean;
  centerResize?: boolean;
  resizeSnap?: number;
  angleSnap?: number;
  guides?: boolean;
  guideThreshold?: number;
  handleSize?: number;
  touchHandleSize?: number;
  /** Handles on a multi-selection resize all members together. */
  groupTransform?: boolean;
  /** Keyboard transform mode: Enter on a selection, arrows resize, R rotates, Escape leaves. */
  keyboardMode?: boolean;
  /** Ports on nodes: rendering, visibility, validation and connecting. */
  ports?: DiagramPortOptions;
  /** Called with a proposed change; return false to cancel it. */
  validate?: (change: { id: string; kind: 'resize' | 'rotate'; rect: TRect; rotation: number }) => boolean;
}

/** What the controller needs from the diagram element. */
export interface TransformHost {
  model: { nodes: DiagramNode[]; getNode(id: string): DiagramNode | undefined; updateNode(id: string, u: Partial<DiagramNode>): void };
  selectedIds: string[];
  readOnly: boolean;
  viewport: { zoom: number };
  clientToModel(p: TPoint): TPoint | null;
  requestUpdate(): void;
  record(): void;
  selectFromGesture(ids: readonly string[], additive: boolean): void;
  isLocked(id?: string): boolean;
  emitTransform(name: string, detail: Record<string, unknown>): void;
  announce(text: string): void;
}

type Gesture =
  | { kind: 'resize'; pointerId: number; handle: ResizeHandle; start: Map<string, TRect>; from: TRect; startPoint: TPoint; recorded: boolean }
  | { kind: 'rotate'; pointerId: number; id: string; startRotation: number; recorded: boolean }
  | { kind: 'marquee'; pointerId: number; origin: TPoint; current: TPoint; additive: boolean }
  | { kind: 'lasso'; pointerId: number; points: TPoint[]; additive: boolean };

export const transformStyles = css`
  .tf-frame { fill: none; stroke: var(--war-diagram-selection); stroke-width: 1; stroke-dasharray: 4 2; pointer-events: none; }
  .tf-handle { fill: var(--war-diagram-node-bg); stroke: var(--war-diagram-selection); stroke-width: 1.5; }
  .tf-hit { fill: transparent; stroke: none; }
  .tf-handle-group:focus-visible .tf-handle { stroke-width: 3; }
  .tf-rotate-stem { stroke: var(--war-diagram-selection); pointer-events: none; }
  .tf-rotate .tf-handle { cursor: grab; }
  .tf-marquee { fill: var(--war-diagram-selection); fill-opacity: 0.12; stroke: var(--war-diagram-selection); stroke-dasharray: 4 2; pointer-events: none; }
  .tf-lasso { fill: var(--war-diagram-selection); fill-opacity: 0.08; stroke: var(--war-diagram-selection); stroke-dasharray: 4 2; pointer-events: none; }
  .tf-guide { stroke: var(--war-diagram-selection); stroke-width: 1; pointer-events: none; }
  .tf-port { cursor: crosshair; }
  .tf-port > :not(.tf-port-hit):not(text) { fill: var(--war-diagram-node-bg); stroke: var(--war-diagram-node-stroke); stroke-width: 1.5; }
  .tf-port.dir-input > :not(.tf-port-hit):not(text) { stroke: var(--war-diagram-selection); }
  .tf-port.hover > :not(.tf-port-hit):not(text), .tf-port.focused > :not(.tf-port-hit):not(text) { stroke: var(--war-diagram-selection); stroke-width: 3; }
  .tf-port.valid > :not(.tf-port-hit):not(text) { fill: var(--war-diagram-selection); }
  .tf-port.invalid { opacity: 0.35; }
  .tf-port.full > :not(.tf-port-hit):not(text) { stroke-dasharray: 2 2; }
  .tf-port-hit { fill: transparent; stroke: none; }
  .tf-port-label { fill: var(--war-diagram-node-label); font-size: 10px; pointer-events: none; }
  .tf-port-preview { stroke: var(--war-diagram-selection); stroke-width: 1.5; stroke-dasharray: 4 2; pointer-events: none; }
  .tf-port-preview.invalid { opacity: 0.4; }
  @media (prefers-reduced-motion: no-preference) { .tf-handle { transition: stroke-width 0.1s; } }
`;

const rectOf = (n: DiagramNode): TRect => ({ x: n.x, y: n.y, width: n.width, height: n.height });

export class DiagramTransformController {
  options: DiagramTransformOptions = {};
  private gesture: Gesture | undefined;
  private guides: AlignGuide[] = [];
  private pointerType = 'mouse';
  private keyMode = false;

  readonly portController: DiagramPortController;

  constructor(private readonly host: TransformHost) {
    this.portController = new DiagramPortController(host as never);
  }

  get active(): boolean { return this.gesture !== undefined; }
  get keyboardTransforming(): boolean { return this.keyMode; }

  private selectedNodes(): DiagramNode[] {
    return this.host.selectedIds.map((id) => this.host.model.getNode(id)).filter((n): n is DiagramNode => !!n && !this.host.isLocked(n.id));
  }

  private limits(node: DiagramNode) {
    return { minWidth: node.minWidth, minHeight: node.minHeight, maxWidth: node.maxWidth, maxHeight: node.maxHeight };
  }

  pointerDown(event: PointerEvent): boolean {
    this.portController.options = this.options.ports;
    if (this.portController.pointerDown(event)) return true;
    this.pointerType = event.pointerType || 'mouse';
    if (event.button !== 0 || this.host.readOnly) return false;
    const target = event.target as Element;
    const model = this.host.clientToModel({ x: event.clientX, y: event.clientY });
    if (!model) return false;
    const handleEl = target.closest('.tf-handle-group');
    if (handleEl) {
      const nodes = this.selectedNodes();
      if (!nodes.length) return false;
      if (handleEl.getAttribute('data-kind') === 'rotate') {
        const node = nodes[0]!;
        this.gesture = { kind: 'rotate', pointerId: event.pointerId, id: node.id, startRotation: node.rotation ?? 0, recorded: false };
      } else {
        const start = new Map(nodes.map((n) => [n.id, rectOf(n)]));
        const from = unionRect([...start.values()])!;
        this.gesture = { kind: 'resize', pointerId: event.pointerId, handle: handleEl.getAttribute('data-handle') as ResizeHandle, start, from, startPoint: model, recorded: false };
      }
      this.capture(event);
      return true;
    }
    const tool = this.options.tool ?? 'pointer';
    const onEmpty = !target.closest('.diagram-node, .diagram-connector, .er-port');
    const touchPan = event.pointerType === 'touch' && tool === 'pointer';
    if (onEmpty && tool !== 'pointer' && !touchPan) {
      const additive = event.shiftKey || event.ctrlKey || event.metaKey;
      this.gesture = tool === 'lasso'
        ? { kind: 'lasso', pointerId: event.pointerId, points: [model], additive }
        : { kind: 'marquee', pointerId: event.pointerId, origin: model, current: model, additive };
      this.capture(event);
      this.host.requestUpdate();
      return true;
    }
    return false;
  }

  private capture(event: PointerEvent): void {
    try { (event.currentTarget as SVGSVGElement).setPointerCapture?.(event.pointerId); } catch { /* not available in every DOM */ }
  }

  pointerMove(event: PointerEvent): boolean {
    this.portController.options = this.options.ports;
    if (this.portController.pointerMove(event)) return true;
    const g = this.gesture;
    if (!g || g.pointerId !== event.pointerId) return false;
    const p = this.host.clientToModel({ x: event.clientX, y: event.clientY });
    if (!p) return true;
    if (g.kind === 'marquee') g.current = p;
    else if (g.kind === 'lasso') g.points.push(p);
    else if (g.kind === 'resize') this.applyResize(g, p, event);
    else this.applyRotate(g, p, event);
    this.host.requestUpdate();
    return true;
  }

  private applyResize(g: Extract<Gesture, { kind: 'resize' }>, p: TPoint, event: { shiftKey: boolean; altKey: boolean }): void {
    const o = this.options;
    const dx = p.x - g.startPoint.x, dy = p.y - g.startPoint.y;
    const single = g.start.size === 1 ? this.host.model.getNode([...g.start.keys()][0]!) : undefined;
    const next = resizeRect(g.from, g.handle, dx, dy, {
      ...(single ? this.limits(single) : {}),
      keepAspect: o.keepAspect || event.shiftKey,
      fromCenter: o.centerResize || event.altKey,
      snap: o.resizeSnap,
    });
    let final = next;
    this.guides = [];
    if (o.guides) {
      const others = this.host.model.nodes.filter((n) => !g.start.has(n.id)).map(rectOf);
      const a = alignmentGuides(next, others, o.guideThreshold ?? 5);
      this.guides = a.guides;
      if (a.dx && g.handle.includes('e')) final = { ...final, width: final.width + a.dx };
      else if (a.dx && g.handle.includes('w')) final = { ...final, x: final.x + a.dx, width: final.width - a.dx };
      if (a.dy && g.handle.includes('s')) final = { ...final, height: final.height + a.dy };
      else if (a.dy && g.handle.includes('n')) final = { ...final, y: final.y + a.dy, height: final.height - a.dy };
    }
    const items = [...g.start.entries()].map(([id, r]) => ({ id, ...r }));
    const moved = o.groupTransform === false && items.length > 1 ? items : transformGroup(items, g.from, final);
    if (o.validate && !o.validate({ id: moved[0]!.id, kind: 'resize', rect: final, rotation: 0 })) return;
    if (!g.recorded) { this.host.record(); g.recorded = true; }
    for (const m of moved) this.host.model.updateNode(m.id, { x: m.x, y: m.y, width: m.width, height: m.height });
  }

  private applyRotate(g: Extract<Gesture, { kind: 'rotate' }>, p: TPoint, event: { shiftKey: boolean }): void {
    const node = this.host.model.getNode(g.id);
    if (!node) return;
    const step = event.shiftKey ? 15 : this.options.angleSnap ?? 0;
    const rotation = snapAngle(angleToPoint(rectOf(node), p), step);
    if (this.options.validate && !this.options.validate({ id: node.id, kind: 'rotate', rect: rectOf(node), rotation })) return;
    if (!g.recorded) { this.host.record(); g.recorded = true; }
    this.host.model.updateNode(node.id, { rotation });
  }

  pointerUp(event: PointerEvent): boolean {
    if (this.portController.pointerUp(event)) return true;
    const g = this.gesture;
    if (!g || g.pointerId !== event.pointerId) return false;
    this.gesture = undefined;
    this.guides = [];
    if (g.kind === 'marquee' || g.kind === 'lasso') {
      const items = this.host.model.nodes.map((n) => ({ id: n.id, ...rectOf(n) }));
      const ids = g.kind === 'marquee'
        ? marqueeSelect(items, normalizeRect(g.origin, g.current), this.options.marqueeMode ?? 'intersect')
        : lassoSelect(items, simplifyLasso(g.points));
      this.host.selectFromGesture(ids, g.additive);
      this.host.emitTransform(g.kind === 'marquee' ? 'marquee-select' : 'lasso-select', { ids });
    } else {
      const ids = g.kind === 'resize' ? [...g.start.keys()] : [g.id];
      this.host.emitTransform(g.kind === 'resize' ? 'transform-resize' : 'transform-rotate', { ids, nodes: ids.map((i) => this.host.model.getNode(i)) });
    }
    this.host.requestUpdate();
    return true;
  }

  /** Keyboard transform mode. Returns true when the key was consumed. */
  keyDown(event: KeyboardEvent): boolean {
    this.portController.options = this.options.ports;
    if (this.portController.keyDown(event)) return true;
    if (!this.options.keyboardMode || this.host.readOnly) return false;
    if (!this.keyMode) {
      if (event.key === 'Enter' && event.shiftKey && this.selectedNodes().length) {
        this.keyMode = true;
        this.host.announce('Transform mode on. Arrows resize, R rotates, Escape exits.');
        this.host.requestUpdate();
        return true;
      }
      return false;
    }
    const nodes = this.selectedNodes();
    const step = event.shiftKey ? 10 : 1;
    if (event.key === 'Escape' || event.key === 'Enter') {
      this.keyMode = false;
      this.host.announce('Transform mode off.');
      this.host.requestUpdate();
      return true;
    }
    const d = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowDown: [0, step], ArrowUp: [0, -step] }[event.key];
    if (!nodes.length || (!d && event.key.toLowerCase() !== 'r')) return false;
    this.host.record();
    for (const n of nodes) {
      if (d) {
        const r = resizeRect(rectOf(n), d[0] ? 'e' : 's', d[0]!, d[1]!, this.limits(n));
        this.host.model.updateNode(n.id, { width: r.width, height: r.height });
      } else this.host.model.updateNode(n.id, { rotation: snapAngle((n.rotation ?? 0) + (event.shiftKey ? -15 : 15), 15) });
    }
    const n = nodes[0]!;
    const cur = this.host.model.getNode(n.id)!;
    this.host.announce(`${cur.width} by ${cur.height}, rotation ${cur.rotation ?? 0} degrees`);
    this.host.emitTransform('transform-resize', { ids: nodes.map((x) => x.id), nodes: nodes.map((x) => this.host.model.getNode(x.id)) });
    this.host.requestUpdate();
    return true;
  }

  /** SVG overlay drawn inside the viewport group. */
  render(): TemplateResult | typeof import('lit').nothing | TemplateResult[] {
    const o = this.options;
    const parts: TemplateResult[] = [];
    const g = this.gesture;
    if (g?.kind === 'marquee') {
      const r = normalizeRect(g.origin, g.current);
      parts.push(svg`<rect class="tf-marquee" part="marquee" x=${r.x} y=${r.y} width=${r.width} height=${r.height}></rect>`);
    } else if (g?.kind === 'lasso') {
      parts.push(svg`<polygon class="tf-lasso" part="lasso" points=${g.points.map((p) => `${p.x},${p.y}`).join(' ')}></polygon>`);
    }
    for (const gd of this.guides)
      parts.push(svg`<line class="tf-guide" part="guide" x1=${gd.axis === 'x' ? gd.position : gd.from} x2=${gd.axis === 'x' ? gd.position : gd.to} y1=${gd.axis === 'x' ? gd.from : gd.position} y2=${gd.axis === 'x' ? gd.to : gd.position}></line>`);
    const nodes = this.selectedNodes();
    if ((o.handles || o.rotate || this.keyMode) && nodes.length && !this.host.readOnly && (nodes.length === 1 || o.groupTransform !== false)) {
      const box = nodes.length === 1 ? rectOf(nodes[0]!) : unionRect(nodes.map(rectOf))!;
      const rot = nodes.length === 1 ? nodes[0]!.rotation ?? 0 : 0;
      const zoom = Math.max(this.host.viewport.zoom, 0.01);
      const size = (o.handleSize ?? 8) / zoom;
      const hit = handleHitSize(o.handleSize ?? 8, this.pointerType, o.touchHandleSize ?? 44) / zoom;
      const focusable = this.keyMode ? '0' : '-1';
      const hs = (o.handles || this.keyMode) ? RESIZE_HANDLES.map((h) => {
        const pt = handlePoint(box, h);
        return svg`<g class="tf-handle-group" part="resize-handle" data-handle=${h} role="button" tabindex=${focusable} aria-label=${handleLabel(h)}><circle class="tf-hit" cx=${pt.x} cy=${pt.y} r=${hit / 2}></circle><rect class="tf-handle" x=${pt.x - size / 2} y=${pt.y - size / 2} width=${size} height=${size} data-cursor=${h}></rect></g>`;
      }) : [];
      const top = handlePoint(box, 'n');
      const rotateHandle = o.rotate && nodes.length === 1 ? svg`<line class="tf-rotate-stem" x1=${top.x} y1=${top.y} x2=${top.x} y2=${top.y - 24 / zoom}></line><g class="tf-handle-group tf-rotate" part="rotate-handle" data-kind="rotate" role="button" tabindex=${focusable} aria-label="Rotate"><circle class="tf-hit" cx=${top.x} cy=${top.y - 24 / zoom} r=${hit / 2}></circle><circle class="tf-handle" cx=${top.x} cy=${top.y - 24 / zoom} r=${size / 2}></circle></g>` : undefined;
      parts.push(svg`<g class="tf-overlay" part="transform-overlay" transform=${rot ? `rotate(${rot} ${box.x + box.width / 2} ${box.y + box.height / 2})` : ''}><rect class="tf-frame" x=${box.x} y=${box.y} width=${box.width} height=${box.height}></rect>${hs}${rotateHandle ?? ''}</g>`);
    }
    this.portController.options = o.ports;
    parts.push(...this.portController.render());
    return parts;
  }
}
