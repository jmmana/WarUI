import { DiagramBaseOptionsLayout } from './diagram-base-options-layout.js';
import { getDiagramHost } from './diagram-host.js';
import { onPointerDown } from './diagram-pointer-down.js';

export class DiagramBasePointerDown extends DiagramBaseOptionsLayout {
  private onPointerDown = (event: PointerEvent): void => onPointerDown(getDiagramHost(this), event);
}
