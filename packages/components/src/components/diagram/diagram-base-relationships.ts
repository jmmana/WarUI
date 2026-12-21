import { type ErCardinality,type ErColumn } from '@warlockcode/warui-core/diagram/er';
import { type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { DiagramBasePointerUp } from './diagram-base-pointer-up.js';
import { getDiagramHost } from './diagram-host.js';
import { createColumn, createTable, updateReconnect, applyRedo, closeColumn, closeRelationship, applyUndo, updateRelationship } from './diagram-relationships.js';

export class DiagramBaseRelationships extends DiagramBasePointerUp {
  undo(): boolean { return applyUndo(getDiagramHost(this)); }

  redo(): boolean { return applyRedo(getDiagramHost(this)); }

  /** Changes a relationship's cardinalities, label or identifying flag. */
  updateRelationship(id: string, patch: { sourceCard?: ErCardinality; targetCard?: ErCardinality; label?: string; identifying?: boolean; },): boolean { return updateRelationship(getDiagramHost(this), id, patch); }

  removeRelationship(id: string): boolean { return closeRelationship(getDiagramHost(this), id); }

  private handleReconnect(from: { nodeId: string; portId: string; reconnect?: { id: string; end: 'source' | 'target' }; }, hit: { nodeId: string; portId: string },): void { updateReconnect(getDiagramHost(this), from, hit); }

  /** Adds an empty table at a model position and returns its id. */
  addTable(position?: DiagramPoint, name?: string): string { return createTable(getDiagramHost(this), position, name); }

  /** Public column API: add, remove, move or change a column. */
  addColumn(nodeId: string, column?: Partial<ErColumn>): string | undefined { return createColumn(getDiagramHost(this), nodeId, column); }

  removeColumn(nodeId: string, columnId: string): void { closeColumn(getDiagramHost(this), nodeId, columnId); }
}
