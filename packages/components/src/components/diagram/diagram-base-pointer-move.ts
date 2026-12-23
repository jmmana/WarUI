import { DiagramBasePointerDown } from './diagram-base-pointer-down.js';
import { getDiagramHost } from './diagram-host.js';
import { handlePointerMove } from './diagram-pointer-move.js';

export class DiagramBasePointerMove extends DiagramBasePointerDown {
  private handlePointerMoveEvent = (event: PointerEvent): void => handlePointerMove(getDiagramHost(this), event);
}
