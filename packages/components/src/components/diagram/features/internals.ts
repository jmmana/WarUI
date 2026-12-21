import type {
  DiagramModel,
  DiagramPoint,
} from '@warlockcode/warui-core/diagram/model';
import type { DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import type {
  ErCardinality,
  ErColumn,
} from '@warlockcode/warui-core/diagram/er';
import type { DiagramExtras } from '../war-diagram-extras.js';

export type ErEditorState =
  | { kind: 'edge'; id: string; x: number; y: number }
  | { kind: 'column'; nodeId: string; columnId: string; x: number; y: number }
  | { kind: 'table'; nodeId: string; x: number; y: number };

/**
 * Members of WarDiagram shared with its feature modules.
 */
export interface DiagramInternals {
  readonly model: DiagramModel;
  readonly extras: DiagramExtras;
  readonly findOpen: boolean;
  readonly findQuery: string;
  readonly findIds: string[];
  readonly findIndex: number;
  editor: ErEditorState | undefined;
  readonly effect: { id: string; a: DiagramPoint; b: DiagramPoint } | undefined;
  onFindInput(event: Event): void;
  handleFindKeyDownEvent(event: KeyboardEvent): void;
  findPrevious(): void;
  findNext(): void;
  closeFind(): void;
  editorStyle(editor: ErEditorState): string;
  getConnectorRoute(id: string): DiagramRoute | undefined;
  updateRelationship(
    id: string,
    patch: {
      sourceCard?: ErCardinality;
      targetCard?: ErCardinality;
      label?: string;
      identifying?: boolean;
    },
  ): void;
  removeRelationship(id: string): void;
  renameTable(nodeId: string, name: string, recordHistory?: boolean): void;
  addColumn(nodeId: string): void;
  removeNode(id: string): void;
  updateColumn(
    nodeId: string,
    columnId: string,
    patch: Partial<ErColumn>,
    recordHistory?: boolean,
  ): void;
  moveColumn(nodeId: string, columnId: string, delta: -1 | 1): void;
  removeColumn(nodeId: string, columnId: string): void;
  commitSelection(
    nodeIds: readonly string[],
    connectorIds: readonly string[],
    source: 'user' | 'api' | 'keyboard',
  ): void;
  removeSelection(): void;
  requestUpdate(): void;
}
