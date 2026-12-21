import { type ErColumn,createErRelationship } from '@warlockcode/warui-core/diagram/er';
import { DiagramBaseSurfaceEvents } from './diagram-base-surface-events.js';
import { getDiagramHost } from './diagram-host.js';
import { applyConnectPorts, editorStyle, updateMoveColumn, closeSelection, updateRenameTable, updateColumn } from './diagram-table-editor.js';
import type { ErEditor } from './diagram-types.js';

export class DiagramBaseTableEditor extends DiagramBaseSurfaceEvents {
  moveColumn(nodeId: string, columnId: string, delta: number): void { updateMoveColumn(getDiagramHost(this), nodeId, columnId, delta); }

  updateColumn(nodeId: string, columnId: string, patch: Partial<Omit<ErColumn, 'id'>>, record = true,): void { updateColumn(getDiagramHost(this), nodeId, columnId, patch, record); }

  renameTable(nodeId: string, name: string, record = true): void { updateRenameTable(getDiagramHost(this), nodeId, name, record); }

  removeSelection(): void { closeSelection(getDiagramHost(this)); }

  private editorStyle(editor: ErEditor): string { return editorStyle(getDiagramHost(this), editor); }

  /** Creates a relationship between two column ports; returns its id, or undefined when invalid. */
  connectPorts(from: { nodeId: string; portId: string }, to: { nodeId: string; portId: string }, options: Parameters<typeof createErRelationship>[3] = {},): string | undefined { return applyConnectPorts(getDiagramHost(this), from, to, options); }
}
