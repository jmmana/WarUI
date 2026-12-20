import { type ErColumn,createErRelationship } from '@warlockcode/warui-core/diagram/er';
import { type DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseSurfaceEvents } from './diagram-base-surface-events.js';
import { getDiagramHost } from './diagram-host.js';
import { connectPorts,editorStyle,handleDoubleTap,motionAllowed,moveColumn,openEditor,portAt,relationshipError,removeSelection,renameTable,renderEditor,updateColumn } from './diagram-table-editor.js';
import type { ErEditor } from './diagram-types.js';

export class DiagramBaseTableEditor extends DiagramBaseSurfaceEvents {
  moveColumn(nodeId: string, columnId: string, delta: number): void { moveColumn(getDiagramHost(this), nodeId, columnId, delta); }

  updateColumn(nodeId: string, columnId: string, patch: Partial<Omit<ErColumn, 'id'>>, record = true,): void { updateColumn(getDiagramHost(this), nodeId, columnId, patch, record); }

  renameTable(nodeId: string, name: string, record = true): void { renameTable(getDiagramHost(this), nodeId, name, record); }

  removeSelection(): void { removeSelection(getDiagramHost(this)); }

  /** Two quick presses at the same spot open an editor (or add a table on the empty canvas). */
  private handleDoubleTap(event: PointerEvent, target: Element): boolean { return handleDoubleTap(getDiagramHost(this), event, target); }

  private openEditor(editor: ErEditor): void { openEditor(getDiagramHost(this), editor); }

  private editorStyle(editor: ErEditor): string { return editorStyle(getDiagramHost(this), editor); }

  private renderEditor() { return renderEditor(getDiagramHost(this)); }

  private portAt(event: PointerEvent,): { nodeId: string; portId: string; node: DiagramNode } | undefined { return portAt(getDiagramHost(this), event); }

  private relationshipError(from: { nodeId: string; portId: string }, to: { nodeId: string; portId: string },): string | undefined { return relationshipError(getDiagramHost(this), from, to); }

  /** Creates a relationship between two column ports; returns its id, or undefined when invalid. */
  connectPorts(from: { nodeId: string; portId: string }, to: { nodeId: string; portId: string }, options: Parameters<typeof createErRelationship>[3] = {},): string | undefined { return connectPorts(getDiagramHost(this), from, to, options); }

  /** True when connection effects may play: `motion` is on and the user does not prefer reduced motion. */
  private motionAllowed(): boolean { return motionAllowed(getDiagramHost(this)); }
}
