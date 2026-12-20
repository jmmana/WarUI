import { type DiagramModelSnapshot } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseGroupsToolbar } from './diagram-base-groups-toolbar.js';
import { getDiagramHost } from './diagram-host.js';
import { announce, canRedo, canUndo, emitTransform, handleKeyDown, onKeyUp, onMinimapPointer, setSrc, setFromGesture, snapshotWithLayers } from './diagram-keyboard-zoom.js';

export class DiagramBaseKeyboardZoom extends DiagramBaseGroupsToolbar {
  private handleKeyDownEvent = (event: KeyboardEvent): void => handleKeyDown(getDiagramHost(this), event);

  private onKeyUp = (event: KeyboardEvent): void => onKeyUp(getDiagramHost(this), event);

  private onMinimapPointer(event: PointerEvent, begin = false): void { onMinimapPointer(getDiagramHost(this), event, begin); }

  selectFromGesture(ids: readonly string[], additive: boolean): void { setFromGesture(getDiagramHost(this), ids, additive); }

  emitTransform(name: string, detail: Record<string, unknown>): void { emitTransform(getDiagramHost(this), name, detail); }

  announce(text: string): void { announce(getDiagramHost(this), text); }

  /** Pushes a snapshot (default: the current model) so the next change can be undone. */
  private setSnapshot(snapshot: DiagramModelSnapshot = snapshotWithLayers(getDiagramHost(this)),): void { setSrc(getDiagramHost(this), snapshot); }

  get canUndo(): boolean { return canUndo(getDiagramHost(this)); }

  get canRedo(): boolean { return canRedo(getDiagramHost(this)); }
}
