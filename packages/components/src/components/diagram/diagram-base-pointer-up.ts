import { DiagramBasePointerMove } from './diagram-base-pointer-move.js';
import { getDiagramHost } from './diagram-host.js';
import { handlePointerUp, onWheel } from './diagram-pointer-up.js';

export class DiagramBasePointerUp extends DiagramBasePointerMove {
  private handlePointerUpEvent = (event: PointerEvent): void => handlePointerUp(getDiagramHost(this), event);

  private onWheel = (event: WheelEvent): void => onWheel(getDiagramHost(this), event);
}
