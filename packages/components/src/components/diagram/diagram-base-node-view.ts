import { type DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { type TemplateResult } from 'lit';
import { DiagramBaseNodeStyles } from './diagram-base-node-styles.js';
import { getDiagramHost } from './diagram-host.js';
import { renderNode } from './diagram-node-view.js';

export class DiagramBaseNodeView extends DiagramBaseNodeStyles {
  private renderNode(node: DiagramNode, index: number, defs: Map<string, { id: string; template: TemplateResult }>,) { return renderNode(getDiagramHost(this), node, index, defs); }
}
