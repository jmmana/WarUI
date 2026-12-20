import { type DiagramConnector,type DiagramNode,type DiagramRect } from '@warlockcode/warui-core/diagram/model';
import { type DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import { DiagramBaseConnectEffects } from './diagram-base-connect-effects.js';
import { activateConnector,addNode,getPageBounds,onConnectorClick,onConnectorKeyDown,renderConnector,setHoveredConnector,targetItem } from './diagram-connector-interaction.js';
import { getDiagramHost } from './diagram-host.js';
import { type DiagramPointerTarget } from './pointer-target.js';

export class DiagramBaseConnectorInteraction extends DiagramBaseConnectEffects {
  private renderConnector(connector: DiagramConnector, nodes: Map<string, DiagramNode>, parallel: Map<string, { index: number; count: number }>,) { return renderConnector(getDiagramHost(this), connector, nodes, parallel); }

  private setHoveredConnector(id: string | undefined): void { setHoveredConnector(getDiagramHost(this), id); }

  private activateConnector(id: string, add: boolean): void { activateConnector(getDiagramHost(this), id, add); }

  /** Clicks without a pointer press, such as those of assistive technology. */
  private onConnectorClick(id: string, event: MouseEvent): void { onConnectorClick(getDiagramHost(this), id, event); }

  private onConnectorKeyDown(id: string, event: KeyboardEvent): void { onConnectorKeyDown(getDiagramHost(this), id, event); }

  addNode(node: DiagramNodeInput): void { addNode(getDiagramHost(this), node); }

  private getPageBounds(): DiagramRect { return getPageBounds(getDiagramHost(this)); }

  private targetItem(t: DiagramPointerTarget): unknown { return targetItem(getDiagramHost(this), t); }
}
