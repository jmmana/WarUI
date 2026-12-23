import { DiagramBasePointerMove } from './diagram-base-pointer-move.js';
import { getDiagramHost } from './diagram-host.js';
import { handlePointerUp, handleWheel } from './diagram-pointer-up.js';

export class DiagramBasePointerUp extends DiagramBasePointerMove {
  private handlePointerUpEvent = (event: PointerEvent): void => handlePointerUp(getDiagramHost(this), event);

  private handleWheel = (event: WheelEvent): void => handleWheel(getDiagramHost(this), event);
}
