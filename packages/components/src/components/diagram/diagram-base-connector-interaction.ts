import { type DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import { DiagramBaseConnectEffects } from './diagram-base-connect-effects.js';
import { createNode } from './diagram-connector-interaction.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseConnectorInteraction extends DiagramBaseConnectEffects {

  addNode(node: DiagramNodeInput): void { createNode(getDiagramHost(this), node); }
}
