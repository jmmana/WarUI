import { type ErCardinality,type ErColumn } from '@warlockcode/warui-core/diagram/er';
import { type DiagramConnector,type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { DiagramBasePointerUp } from './diagram-base-pointer-up.js';
import { getDiagramHost } from './diagram-host.js';
import { addColumn,addTable,editTable,reconnect,redo,removeColumn,removeRelationship,replaceConnector,undo,updateRelationship } from './diagram-relationships.js';

export class DiagramBaseRelationships extends DiagramBasePointerUp {
  undo(): boolean { return undo(getDiagramHost(this)); }

  redo(): boolean { return redo(getDiagramHost(this)); }

  /** Changes a relationship's cardinalities, label or identifying flag. */
  updateRelationship(id: string, patch: { sourceCard?: ErCardinality; targetCard?: ErCardinality; label?: string; identifying?: boolean; },): boolean { return updateRelationship(getDiagramHost(this), id, patch); }

  private replaceConnector(next: DiagramConnector): void { replaceConnector(getDiagramHost(this), next); }

  removeRelationship(id: string): boolean { return removeRelationship(getDiagramHost(this), id); }

  private reconnect(from: { nodeId: string; portId: string; reconnect?: { id: string; end: 'source' | 'target' }; }, hit: { nodeId: string; portId: string },): void { reconnect(getDiagramHost(this), from, hit); }

  /** Adds an empty table at a model position and returns its id. */
  addTable(position?: DiagramPoint, name?: string): string { return addTable(getDiagramHost(this), position, name); }

  /** Applies an edit to a table's columns, name or width and keeps size and ports in sync. */
  private editTable(nodeId: string, edit: ( columns: ErColumn[], name: string, ) => { columns: ErColumn[]; name: string },): void { editTable(getDiagramHost(this), nodeId, edit); }

  /** Public column API: add, remove, move or change a column. */
  addColumn(nodeId: string, column?: Partial<ErColumn>): string | undefined { return addColumn(getDiagramHost(this), nodeId, column); }

  removeColumn(nodeId: string, columnId: string): void { removeColumn(getDiagramHost(this), nodeId, columnId); }
}
