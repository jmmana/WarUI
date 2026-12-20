import { DiagramBaseState } from './diagram-base-state.js';
import { getDiagramHost } from './diagram-host.js';
import { emitPointerEvent,hideTooltip,onSurfaceClick,onSurfaceContextMenu,onSurfaceOut,setHoverTarget,syncTooltip,tooltipText } from './diagram-surface-events.js';
import { type DiagramPointerTarget } from './pointer-target.js';

export class DiagramBaseSurfaceEvents extends DiagramBaseState {
  /**
   * Emits one pointer event for the most specific target. With
   * `pointerBubbling` a port or column event is repeated for its table.
   */
  private emitPointerEvent(name: string, event: Event, options: { target?: DiagramPointerTarget; source?: 'pointer' | 'keyboard' | 'touch'; cancelable?: boolean; client?: { x: number; y: number }; } = {},): boolean { return emitPointerEvent(getDiagramHost(this), name, event, options); }

  private onSurfaceClick = (event: MouseEvent): void => onSurfaceClick(getDiagramHost(this), event);

  private onSurfaceContextMenu = (event: MouseEvent): void => onSurfaceContextMenu(getDiagramHost(this), event);

  private onSurfaceOut = (event: PointerEvent): void => onSurfaceOut(getDiagramHost(this), event);

  /** Emits balanced leave/enter events when the hovered or focused item changes. */
  private setHoverTarget(element: Element | null, event: Event, source: 'pointer' | 'keyboard',): void { setHoverTarget(getDiagramHost(this), element, event, source); }

  private tooltipText(target: DiagramPointerTarget): string { return tooltipText(getDiagramHost(this), target); }

  /** Schedules, or removes, the tooltip for the item under the pointer or focus. */
  private syncTooltip(target: DiagramPointerTarget | undefined, event: Event): void { syncTooltip(getDiagramHost(this), target, event); }

  private hideTooltip(): void { hideTooltip(getDiagramHost(this)); }
}
