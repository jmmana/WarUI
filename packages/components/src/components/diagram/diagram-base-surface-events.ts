import { DiagramBaseState } from './diagram-base-state.js';
import { getDiagramHost } from './diagram-host.js';
import { emitPointerEvent, onSurfaceClick, onSurfaceContextMenu, handleSurfaceOut } from './diagram-surface-events.js';
import { type DiagramPointerTarget } from './pointer-target.js';

export class DiagramBaseSurfaceEvents extends DiagramBaseState {
  /**
   * Emits one pointer event for the most specific target. With
   * `pointerBubbling` a port or column event is repeated for its table.
   */
  private emitPointerEvent(name: string, event: Event, options: { target?: DiagramPointerTarget; source?: 'pointer' | 'keyboard' | 'touch'; cancelable?: boolean; client?: { x: number; y: number }; } = {},): boolean { return emitPointerEvent(getDiagramHost(this), name, event, options); }

  private onSurfaceClick = (event: MouseEvent): void => onSurfaceClick(getDiagramHost(this), event);

  private onSurfaceContextMenu = (event: MouseEvent): void => onSurfaceContextMenu(getDiagramHost(this), event);

  private handleSurfaceOutEvent = (event: PointerEvent): void => handleSurfaceOut(getDiagramHost(this), event);
}
