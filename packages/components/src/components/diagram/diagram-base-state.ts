import { type DiagramConnector,type DiagramPort } from '@warlockcode/warui-core/diagram/model';
import { type DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import { DiagramBaseRender } from './diagram-base-render.js';
import { getDiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';
import { setHoverTarget } from './diagram-surface-events.js';

export class DiagramBaseState extends DiagramBaseRender {
  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    const host = getDiagramHost(this);
    if (name === 'aria-label' || name === 'aria-labelledby') {
      this.requestUpdate();
    } else if (name === 'readonly') {
      // HTML presence semantics: any value, even an empty one, means true.
      host.readOnly = value !== null;
    } else if (name === 'nodes' || name === 'edges') {
      if (value === null) return;
      try {
        const parsed: unknown = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new TypeError('expected an array');
        if (name === 'nodes') (host as unknown as WarDiagram).nodes = parsed as DiagramNodeInput[];
        else this.edges = parsed as DiagramConnector[];
      } catch (error) {
        console.warn(`war-diagram: the "${name}" attribute is not a JSON array.`, error);
      }
    } else super.attributeChangedCallback(name, old, value);
  }

  /** Edges of the diagram: an alias of `connectors`. */
  get edges(): DiagramConnector[] {
    return getDiagramHost(this).connectors;
  }

  set edges(value: readonly DiagramConnector[]) {
    (getDiagramHost(this) as unknown as WarDiagram).connectors = value;
  }

  private handleSurfaceOverEvent = (event: PointerEvent): void =>
    setHoverTarget(getDiagramHost(this), event.target as Element, event, 'pointer');

  /** Adds a port to a node (see `transformOptions.ports`). */
  addPort(nodeId: string, port: DiagramPort): boolean {
    return (
      this.feature<typeof import('./features/transform.js')>('transform')?.addPort(
        this as unknown as WarDiagram,
        nodeId,
        port,
      ) ?? false
    );
  }

  updatePort(nodeId: string, portId: string, patch: Partial<Omit<DiagramPort, 'id'>>): boolean {
    return (
      this.feature<typeof import('./features/transform.js')>('transform')?.updatePort(
        this as unknown as WarDiagram,
        nodeId,
        portId,
        patch,
      ) ?? false
    );
  }

  removePort(nodeId: string, portId: string): boolean {
    return (
      this.feature<typeof import('./features/transform.js')>('transform')?.removePort(
        this as unknown as WarDiagram,
        nodeId,
        portId,
      ) ?? false
    );
  }
}
