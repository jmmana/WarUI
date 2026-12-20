import { type DiagramModelSnapshot } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseGroupsToolbar } from './diagram-base-groups-toolbar.js';
import { getDiagramHost } from './diagram-host.js';
import { announce,canRedo,canUndo,emitTransform,onKeyDown,onKeyUp,onMinimapPointer,onScrollbarInput,onZoomPreset,onZoomValue,record,renderTransform,restore,selectFromGesture,snapshotWithLayers } from './diagram-keyboard-zoom.js';

export class DiagramBaseKeyboardZoom extends DiagramBaseGroupsToolbar {
  private onKeyDown = (event: KeyboardEvent): void => onKeyDown(getDiagramHost(this), event);

  private onKeyUp = (event: KeyboardEvent): void => onKeyUp(getDiagramHost(this), event);

  private onScrollbarInput(axis: 'x' | 'y', event: Event): void { onScrollbarInput(getDiagramHost(this), axis, event); }

  private onZoomPreset(event: Event): void { onZoomPreset(getDiagramHost(this), event); }

  private onZoomValue(event: Event): void { onZoomValue(getDiagramHost(this), event); }

  private onMinimapPointer(event: PointerEvent, begin = false): void { onMinimapPointer(getDiagramHost(this), event, begin); }

  private renderTransform() { return renderTransform(getDiagramHost(this)); }

  selectFromGesture(ids: readonly string[], additive: boolean): void { selectFromGesture(getDiagramHost(this), ids, additive); }

  emitTransform(name: string, detail: Record<string, unknown>): void { emitTransform(getDiagramHost(this), name, detail); }

  announce(text: string): void { announce(getDiagramHost(this), text); }

  /** Pushes a snapshot (default: the current model) so the next change can be undone. */
  private record(snapshot: DiagramModelSnapshot = this.snapshotWithLayers(),): void { record(getDiagramHost(this), snapshot); }

  get canUndo(): boolean { return canUndo(getDiagramHost(this)); }

  get canRedo(): boolean { return canRedo(getDiagramHost(this)); }

  private snapshotWithLayers(): DiagramModelSnapshot { return snapshotWithLayers(getDiagramHost(this)); }

  private restore(snapshot: DiagramModelSnapshot): void { restore(getDiagramHost(this), snapshot); }
}
