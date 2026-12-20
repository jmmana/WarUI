import { type DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { type TemplateResult } from 'lit';
import { DiagramBaseNodeKeyboard } from './diagram-base-node-keyboard.js';
import { getDiagramHost } from './diagram-host.js';
import { paintNode,renderNodeMedia } from './diagram-node-paint.js';

export class DiagramBaseNodePaint extends DiagramBaseNodeKeyboard {
  /**
   * Turns a resolved style into inline declarations and the gradient,
   * pattern, shadow, clip and mask definitions they refer to.
   */
  private paintNode(node: DiagramNode, path: string, index: number, defs: Map<string, { id: string; template: TemplateResult }>,) { return paintNode(getDiagramHost(this), node, path, index, defs); }

  /** Icon (from the local registry) and image content of a node, read from `data.icon` and `data.image`. */
  private renderNodeMedia(node: DiagramNode) { return renderNodeMedia(getDiagramHost(this), node); }
}
