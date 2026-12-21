import { DiagramBaseState } from './diagram-base-state.js';
import { getDiagramHost } from './diagram-host.js';
import { handleSurfaceClick, handleSurfaceContextMenu, handleSurfaceOut } from './diagram-surface-events.js';

export class DiagramBaseSurfaceEvents extends DiagramBaseState {

  private handleSurfaceClickEvent = (event: MouseEvent): void => handleSurfaceClick(getDiagramHost(this), event);

  private handleSurfaceContextMenuEvent = (event: MouseEvent): void => handleSurfaceContextMenu(getDiagramHost(this), event);

  private handleSurfaceOutEvent = (event: PointerEvent): void => handleSurfaceOut(getDiagramHost(this), event);
}
