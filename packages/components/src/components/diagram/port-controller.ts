import { svg, type TemplateResult } from 'lit';
import {
  DiagramPortIndex,
  diagramDynamicPort,
  diagramPlanReconnect,
  diagramPortLOD,
  diagramPruneDynamicPorts,
} from '@warlockcode/warui-core/diagram/attachment';
import {
  fanOffsets,
  nearestPort,
  portAccessibleName,
  portConnectionCount,
  portPosition,
  resolveNodePorts,
  validatePortConnection,
  type PortRef,
} from '@warlockcode/warui-core/diagram/ports';
import {
  type DiagramConnector,
  type DiagramNode,
  type DiagramPort,
} from '@warlockcode/warui-core/diagram/model';
import { type TPoint } from '@warlockcode/warui-core/diagram/transform';
import type { TransformHost } from './transform-controller.js';

/** Port options, set as `transformOptions.ports`. Ports render only when this object exists. */
export interface DiagramPortOptions {
  /** Default visibility for ports that set none. */
  visibility?: 'always' | 'hover' | 'selected' | 'connecting' | 'hidden';
  showLabels?: boolean;
  /** Dragging from a port creates connectors. */
  connect?: boolean;
  /** Distance in model units within which a drag snaps to a port. */
  magnetRadius?: number;
  /** Highlight valid and invalid targets while dragging. */
  highlightTargets?: boolean;
  validate?: (from: PortRef, to: PortRef) => string | undefined;
  /** Keyboard: P on a selected node walks its ports; Enter starts and completes a connection. */
  keyboard?: boolean;
  /** Spread connectors that share a port sideways. */
  fan?: boolean;
  /** Custom port drawing; return an SVG template centred on (0, 0). */
  render?: (port: DiagramPort, node: DiagramNode) => TemplateResult;
  /** What to do with connectors of a removed port. */
  removePolicy?: 'remove' | 'block';
  /** Shift+drag from a connected port moves that connector's end; `allowDetachToFloating` lets a drop on empty canvas detach it. */
  reconnect?: { allowDetachToFloating?: boolean };
  /** Dropping a connection on a node boundary creates a port there; unused dynamic ports are removed with their last connector. */
  dynamicPorts?: boolean;
  /** Simplify ports at low zoom (`simple` draws bare dots without labels, `hidden` draws none). */
  levelOfDetail?: { simple?: number; hidden?: number };
  /** Use a spatial index for snapping once the diagram has more nodes than this. Default 200. */
  spatialIndexThreshold?: number;
}

type Connect = {
  pointerId: number; from: PortRef; to: TPoint; target?: PortRef; reason?: string; moved: boolean;
  reconnect?: { connector: DiagramConnector; end: 'source' | 'target' };
  dynamicNode?: DiagramNode;
};

const SHAPE_SIZE = 8;

export class DiagramPortController {
  options: DiagramPortOptions | undefined;
  private connect: Connect | undefined;
  private hoverNode: string | undefined;
  private hoverPort: string | undefined;
  private index: DiagramPortIndex | undefined;
  private indexSize = 0;
  private kb: { nodeId: string; index: number; source?: PortRef } | undefined;

  constructor(private readonly host: TransformHost & { model: TransformHost['model'] & { connectors: DiagramConnector[]; addConnector(c: DiagramConnector): void; removeConnector(id: string): boolean } }) {}

  get active(): boolean { return this.connect !== undefined; }

  private ref(nodeId: string | null, portId: string | null): PortRef | undefined {
    const node = nodeId ? this.host.model.getNode(nodeId) : undefined;
    const port = node && portId ? resolveNodePorts(node).find((p) => p.id === portId) : undefined;
    return node && port ? { node, port } : undefined;
  }

  private check(from: PortRef, to: PortRef): string | undefined {
    const skip = this.connect?.reconnect?.connector.id;
    const list = skip ? this.host.model.connectors.filter((c) => c.id !== skip) : this.host.model.connectors;
    return validatePortConnection(from, to, list, this.options?.validate);
  }

  private oriented(a: PortRef, b: PortRef): [PortRef, PortRef] {
    return a.port.direction === 'input' && b.port.direction !== 'input' ? [b, a] : [a, b];
  }

  pointerDown(event: PointerEvent): boolean {
    if (!this.options?.connect || this.host.readOnly || event.button !== 0) return false;
    const el = (event.target as Element).closest('.tf-port');
    if (!el) return false;
    const from = this.ref(el.getAttribute('data-node-id'), el.getAttribute('data-port-id'));
    const at = this.host.clientToModel({ x: event.clientX, y: event.clientY });
    if (!from || !at) return false;
    this.connect = { pointerId: event.pointerId, from, to: at, moved: false };
    if (this.options.reconnect && event.shiftKey) {
      const attached = [...this.host.model.connectors].reverse().find((c) => (c.source.nodeId === from.node.id && c.source.portId === from.port.id) || (c.target.nodeId === from.node.id && c.target.portId === from.port.id));
      if (attached) {
        const end = attached.source.nodeId === from.node.id && attached.source.portId === from.port.id ? 'source' : 'target';
        const other = this.ref(attached[end === 'source' ? 'target' : 'source'].nodeId, attached[end === 'source' ? 'target' : 'source'].portId ?? null);
        if (other) {
          this.connect = { pointerId: event.pointerId, from: other, to: at, moved: false, reconnect: { connector: attached, end } };
          this.host.emitTransform('reconnect-start', { id: attached.id, end });
        }
      }
    }
    try { (event.currentTarget as SVGSVGElement).setPointerCapture?.(event.pointerId); } catch { /* not available in every DOM */ }
    this.host.requestUpdate();
    return true;
  }

  pointerMove(event: PointerEvent): boolean {
    const at = this.host.clientToModel({ x: event.clientX, y: event.clientY });
    const port = (event.target as Element | null)?.closest?.('.tf-port');
    const hn = port?.getAttribute('data-node-id') ?? undefined, hp = port?.getAttribute('data-port-id') ?? undefined;
    if (hn !== this.hoverNode || hp !== this.hoverPort) {
      const was = this.hoverPort;
      this.hoverNode = hn; this.hoverPort = hp;
      if (was && !hp) this.host.emitTransform('port-leave', { portId: was });
      if (hp) this.host.emitTransform('port-enter', { nodeId: hn, portId: hp });
      this.host.requestUpdate();
    }
    const c = this.connect;
    if (!c || c.pointerId !== event.pointerId || !at) return false;
    c.moved = true;
    c.to = at;
    const radius = this.options?.magnetRadius ?? 12;
    const nodes = this.host.model.nodes;
    const accept = (r: PortRef) => !(r.node.id === c.from.node.id && r.port.id === c.from.port.id);
    let hit: PortRef | undefined;
    if (nodes.length > (this.options?.spatialIndexThreshold ?? 200)) {
      if (!this.index || this.indexSize !== nodes.length) { this.index = new DiagramPortIndex(nodes); this.indexSize = nodes.length; }
      const found = this.index.nearest(at, radius);
      hit = found ? this.ref(found.nodeId, found.portId) : undefined;
      if (hit && !accept(hit)) hit = undefined;
    } else hit = nearestPort(at, nodes, radius, accept);
    c.target = hit;
    c.dynamicNode = !hit && this.options?.dynamicPorts ? nodes.find((n) => n.id !== c.from.node.id && at.x >= n.x - radius && at.x <= n.x + n.width + radius && at.y >= n.y - radius && at.y <= n.y + n.height + radius) : undefined;
    c.reason = hit ? this.check(...this.oriented(c.from, hit)) : undefined;
    this.host.requestUpdate();
    return true;
  }

  pointerUp(event: PointerEvent): boolean {
    const c = this.connect;
    if (!c || c.pointerId !== event.pointerId) return false;
    this.connect = undefined;
    if (c.reconnect) {
      this.finishReconnect(c);
    } else if (!c.moved) {
      this.host.emitTransform('port-click', { nodeId: c.from.node.id, portId: c.from.port.id });
    } else if (c.target && !c.reason) {
      const [s, t] = this.oriented(c.from, c.target);
      this.createConnector(s, t);
    } else if (c.dynamicNode) {
      const at = c.to;
      const port = diagramDynamicPort(c.dynamicNode, at, `dyn-${this.host.model.connectors.length + 1}-${Math.round(at.x)}-${Math.round(at.y)}`);
      this.host.record();
      this.host.model.updateNode(c.dynamicNode.id, { ports: [...(c.dynamicNode.ports ?? []), port] });
      const node = this.host.model.getNode(c.dynamicNode.id);
      const to = node && this.ref(node.id, port.id);
      if (to) {
        const [s, t] = this.oriented(c.from, to);
        this.createConnector(s, t);
        this.host.emitTransform('port-add', { nodeId: node.id, port });
      }
    } else if (c.target) {
      this.host.emitTransform('port-connect-rejected', { from: c.from.port.id, to: c.target.port.id, reason: c.reason });
      this.host.announce(c.reason ?? 'Connection not allowed');
    }
    this.host.requestUpdate();
    return true;
  }

  private finishReconnect(c: Connect): void {
    const r = c.reconnect!;
    const plan = c.target && !c.reason
      ? diagramPlanReconnect(this.host.model.connectors, r.connector.id, r.end, { nodeId: c.target.node.id, portId: c.target.port.id })
      : !c.target && c.moved
        ? diagramPlanReconnect(this.host.model.connectors, r.connector.id, r.end, null, { allowDetachToFloating: this.options?.reconnect?.allowDetachToFloating })
        : { ok: false as const, reason: c.reason };
    if (!plan.ok || !plan.connector) {
      this.host.emitTransform('reconnect-cancel', { id: r.connector.id, reason: plan.reason });
      return;
    }
    this.host.record();
    this.host.model.removeConnector(r.connector.id);
    this.host.model.addConnector(plan.connector);
    this.pruneDynamic();
    this.host.emitTransform('reconnect', { id: r.connector.id, end: r.end, connector: plan.connector, detached: plan.detached === true });
    this.host.announce('Connector reconnected');
  }

  /** Drops dynamic ports that no connector uses. */
  pruneDynamic(): void {
    if (!this.options?.dynamicPorts) return;
    for (const n of this.host.model.nodes) {
      if (!n.ports?.some((p) => (p as { dynamic?: boolean }).dynamic)) continue;
      const keep = diagramPruneDynamicPorts(n, this.host.model.connectors);
      if (keep.length !== n.ports.length) this.host.model.updateNode(n.id, { ports: keep });
    }
  }

  private createConnector(s: PortRef, t: PortRef): void {
    const id = `${s.node.id}.${s.port.id}->${t.node.id}.${t.port.id}`;
    this.host.record();
    this.host.model.addConnector({ id, source: { nodeId: s.node.id, portId: s.port.id }, target: { nodeId: t.node.id, portId: t.port.id } });
    this.host.emitTransform('port-connect', { id, source: { nodeId: s.node.id, portId: s.port.id }, target: { nodeId: t.node.id, portId: t.port.id } });
    this.host.announce(`Connected ${portAccessibleName(s.node, s.port, this.host.model.connectors)} to ${t.port.label ?? t.port.id}`);
  }

  keyDown(event: KeyboardEvent): boolean {
    const o = this.options;
    if (!o?.keyboard || this.host.readOnly) return false;
    const sel = this.host.selectedIds[0];
    const node = this.kb ? this.host.model.getNode(this.kb.nodeId) : sel ? this.host.model.getNode(sel) : undefined;
    const ports = node ? resolveNodePorts(node) : [];
    if (!this.kb) {
      if (event.key.toLowerCase() !== 'p' || !node || !ports.length) return false;
      this.kb = { nodeId: node.id, index: 0 };
    } else if (event.key === 'Escape') {
      this.kb = undefined;
    } else if (event.key === 'Tab' || event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp' || (event.key === 'Tab' && event.shiftKey);
      this.kb.index = (this.kb.index + (back ? -1 : 1) + ports.length) % ports.length;
    } else if (event.key === 'Enter') {
      const here = this.ref(this.kb.nodeId, ports[this.kb.index]?.id ?? null);
      if (!here) return false;
      if (!this.kb.source) this.kb.source = here;
      else {
        const [s, t] = this.oriented(this.kb.source, here);
        const why = this.check(s, t);
        if (why) { this.host.announce(why); this.host.emitTransform('port-connect-rejected', { from: s.port.id, to: t.port.id, reason: why }); }
        else this.createConnector(s, t);
        this.kb = undefined;
      }
    } else return false;
    const cur = this.kb && node ? ports[this.kb.index] : undefined;
    if (cur && node) this.host.announce(portAccessibleName(node, cur, this.host.model.connectors));
    this.host.requestUpdate();
    return true;
  }

  /** Adds a port; returns false when the node is unknown or the id is taken. */
  addPort(nodeId: string, port: DiagramPort): boolean {
    const node = this.host.model.getNode(nodeId);
    if (!node || node.ports?.some((p) => p.id === port.id)) return false;
    this.host.record();
    this.host.model.updateNode(nodeId, { ports: [...(node.ports ?? []), port] });
    this.host.emitTransform('port-add', { nodeId, port });
    this.host.requestUpdate();
    return true;
  }

  updatePort(nodeId: string, portId: string, patch: Partial<Omit<DiagramPort, 'id'>>): boolean {
    const node = this.host.model.getNode(nodeId);
    if (!node?.ports?.some((p) => p.id === portId)) return false;
    this.host.record();
    this.host.model.updateNode(nodeId, { ports: node.ports.map((p) => (p.id === portId ? { ...p, ...patch } : p)) });
    this.host.emitTransform('port-update', { nodeId, portId, patch });
    this.host.requestUpdate();
    return true;
  }

  /** Removes a port; its connectors are removed too unless `removePolicy` is `block`. */
  removePort(nodeId: string, portId: string): boolean {
    const node = this.host.model.getNode(nodeId);
    if (!node?.ports?.some((p) => p.id === portId)) return false;
    const attached = this.host.model.connectors.filter((c) => (c.source.nodeId === nodeId && c.source.portId === portId) || (c.target.nodeId === nodeId && c.target.portId === portId));
    if (attached.length && this.options?.removePolicy === 'block') return false;
    this.host.record();
    for (const c of attached) this.host.model.removeConnector(c.id);
    this.host.model.updateNode(nodeId, { ports: node.ports.filter((p) => p.id !== portId) });
    this.host.emitTransform('port-remove', { nodeId, portId, removedConnectors: attached.map((c) => c.id) });
    this.host.requestUpdate();
    return true;
  }

  private visible(port: DiagramPort, node: DiagramNode): boolean {
    const mode = port.visibility ?? this.options?.visibility ?? 'always';
    if (mode === 'hidden') return false;
    if (mode === 'always') return true;
    if (mode === 'hover') return this.hoverNode === node.id || this.hoverPort === port.id;
    if (mode === 'selected') return this.host.selectedIds.includes(node.id);
    return this.connect !== undefined || this.kb !== undefined;
  }

  private shape(port: DiagramPort): TemplateResult {
    const r = (port.size ?? SHAPE_SIZE) / 2;
    if (port.shape === 'square') return svg`<rect x=${-r} y=${-r} width=${r * 2} height=${r * 2}></rect>`;
    if (port.shape === 'diamond') return svg`<polygon points=${`0,${-r} ${r},0 0,${r} ${-r},0`}></polygon>`;
    if (port.shape === 'triangle') return svg`<polygon points=${`0,${-r} ${r},${r} ${-r},${r}`}></polygon>`;
    return svg`<circle r=${r}></circle>`;
  }

  render(): TemplateResult[] {
    const o = this.options;
    if (!o) return [];
    const out: TemplateResult[] = [];
    const conns = this.host.model.connectors;
    const detail = o.levelOfDetail ? diagramPortLOD(this.host.viewport.zoom, o.levelOfDetail) : 'full';
    if (detail === 'hidden') return out;
    for (const node of this.host.model.nodes) {
      const ports = resolveNodePorts(node).filter((p) => this.visible(p, node));
      if (!ports.length) continue;
      const rot = node.rotation ? `rotate(${node.rotation} ${node.x + node.width / 2} ${node.y + node.height / 2})` : '';
      out.push(svg`<g class="tf-port-layer" data-node-id=${node.id} transform=${rot}>${ports.map((port) => {
        const at = portPosition(node, port);
        const target = this.connect && this.connect.from.node.id !== '' ? this.ref(node.id, port.id) : undefined;
        let state = '';
        if (this.connect && o.highlightTargets !== false && target && !(target.node.id === this.connect.from.node.id && target.port.id === this.connect.from.port.id))
          state = this.check(...this.oriented(this.connect.from, target)) ? ' invalid' : ' valid';
        const kbOn = this.kb && this.kb.nodeId === node.id && resolveNodePorts(node)[this.kb.index]?.id === port.id;
        const count = portConnectionCount(conns, node.id, port.id);
        const full = port.maxConnections !== undefined && count >= port.maxConnections;
        const cls = `tf-port${state}${kbOn ? ' focused' : ''}${full ? ' full' : ''}${this.hoverPort === port.id ? ' hover' : ''} dir-${port.direction ?? 'bidirectional'}`;
        const label = port.label && o.showLabels !== false && detail === 'full' ? svg`<text class="tf-port-label" x=${port.side === 'left' ? -8 : 8} y="3" text-anchor=${port.side === 'left' ? 'end' : 'start'}>${port.label}</text>` : '';
        return svg`<g class=${cls} part="port" data-node-id=${node.id} data-port-id=${port.id} data-side=${port.side ?? ''} role="button" aria-label=${portAccessibleName(node, port, conns)} transform=${`translate(${at.x} ${at.y})`}><circle class="tf-port-hit" r="12"></circle>${o.render ? o.render(port, node) : this.shape(port)}${label}</g>`;
      })}</g>`);
    }
    if (this.connect) {
      const from = portPosition(this.connect.from.node, resolveNodePorts(this.connect.from.node).find((p) => p.id === this.connect!.from.port.id) ?? this.connect.from.port);
      const to = this.connect.target ? portPosition(this.connect.target.node, resolveNodePorts(this.connect.target.node).find((p) => p.id === this.connect!.target!.port.id) ?? this.connect.target.port) : this.connect.to;
      out.push(svg`<line class=${`tf-port-preview${this.connect.reason ? ' invalid' : ''}`} part="port-preview" x1=${from.x} y1=${from.y} x2=${to.x} y2=${to.y}></line>`);
    }
    return out;
  }
}

export { fanOffsets };
