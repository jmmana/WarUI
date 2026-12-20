import { DiagramBasePointerMove } from './diagram-base-pointer-move.js';
import { getDiagramHost } from './diagram-host.js';
import { onPointerUp,onWheel,startTouchInertia } from './diagram-pointer-up.js';

export class DiagramBasePointerUp extends DiagramBasePointerMove {
  private onPointerUp = (event: PointerEvent): void => onPointerUp(getDiagramHost(this), event);

  private startTouchInertia(): void { startTouchInertia(getDiagramHost(this)); }

  private onWheel = (event: WheelEvent): void => onWheel(getDiagramHost(this), event);
}
