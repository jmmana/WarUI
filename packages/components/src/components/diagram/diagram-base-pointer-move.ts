import { DiagramBasePointerDown } from './diagram-base-pointer-down.js';
import { getDiagramHost } from './diagram-host.js';
import { onPointerMove } from './diagram-pointer-move.js';

export class DiagramBasePointerMove extends DiagramBasePointerDown {
  private onPointerMove = (event: PointerEvent): void => onPointerMove(getDiagramHost(this), event);
}
