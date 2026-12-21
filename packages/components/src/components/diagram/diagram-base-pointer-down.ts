import { DiagramBaseOptionsLayout } from './diagram-base-options-layout.js';
import { getDiagramHost } from './diagram-host.js';
import { handlePointerDown } from './diagram-pointer-down.js';

export class DiagramBasePointerDown extends DiagramBaseOptionsLayout {
  private handlePointerDownEvent = (event: PointerEvent): void => handlePointerDown(getDiagramHost(this), event);
}
