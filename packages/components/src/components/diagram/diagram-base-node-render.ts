import { type DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseNodePaint } from './diagram-base-node-paint.js';
import { getDiagramHost } from './diagram-host.js';
import { onNodeClick,renderEdgeHandles,renderErTable,renderNodeLabels,selectNode } from './diagram-node-render.js';

export class DiagramBaseNodeRender extends DiagramBaseNodePaint {
  private renderEdgeHandles(nodeById: Map<string, DiagramNode>) { return renderEdgeHandles(getDiagramHost(this), nodeById); }

  /** Extra labels of a node, such as a "has notes" badge; positions follow the node bounds. */
  private renderNodeLabels(node: DiagramNode, relative: boolean) { return renderNodeLabels(getDiagramHost(this), node, relative); }

  private renderErTable(node: DiagramNode) { return renderErTable(getDiagramHost(this), node); }

  private onNodeClick(id: string, event: MouseEvent): void { onNodeClick(getDiagramHost(this), id, event); }

  private selectNode(id: string, event: MouseEvent | KeyboardEvent): void { selectNode(getDiagramHost(this), id, event); }
}
