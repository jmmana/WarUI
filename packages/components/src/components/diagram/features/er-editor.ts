/**
 * Diagram ER inline popover editor (table, column, relationship) and
 * connection animation effect overlay.
 * Roadmap IDs: DIAG-A13-F01, DIAG-A13-F02, DIAG-A13-F03, DIAG-A13-F04,
 * DIAG-A13-F05, DIAG-A13-F06, DIAG-A13-F07, DIAG-A13-F08.
 */
import { html, svg } from 'lit';
import {
  ER_CARDINALITIES,
  ER_SQL_TYPES,
  erCardinalityOf,
  erColumnsOf as erColumnsOfNode,
  type ErCardinality,
} from '@warlockcode/warui-core/diagram/er';
import type {
  DiagramNode,
  DiagramPoint,
} from '@warlockcode/warui-core/diagram/model';
import { getEditorStyle } from '../diagram-editor-style.js';
import type { DiagramHost } from '../diagram-host.js';
import type { WarDiagram } from '../war-diagram.js';
import type { DiagramInternals } from './internals.js';

export { styles } from '../er-editor-styles.js';

const internal = (host: WarDiagram) => host as unknown as DiagramInternals;

function nodeLabel(node: DiagramNode): string {
  const data = node.data as Record<string, unknown> | undefined;
  return typeof data?.label === 'string' && data.label.length > 0
    ? data.label
    : node.id;
}

type ErEditorState = NonNullable<DiagramInternals['editor']>;
type EditorKeys = (event: KeyboardEvent) => void;

/** Renders the connection animation overlay for the active effect. */
function renderEffect(self: DiagramInternals) {
  const fx = self.effect;
  if (!fx) return '';
  const ripple = (c: DiagramPoint, key: string) =>
    [0, 1, 2].map(
      (i) =>
        svg`<circle class="er-ripple" cx=${c.x} cy=${c.y} r="6" style=${`animation-delay:${i * 180}ms`} data-fx=${key}></circle>`,
    );
  const route = self.getConnectorRoute(fx.id);
  return svg`<g class="er-effect" pointer-events="none">
    ${ripple(fx.a, 'source')}${ripple(fx.b, 'target')}
    ${route ? svg`<circle class="er-dot" r="4"><animateMotion dur="0.9s" begin="0s" fill="freeze" path=${route.path}></animateMotion></circle>` : ''}
  </g>`;
}

type ErConnector = DiagramInternals['model']['connectors'][number];

/** Renders the cardinality select for one end of a relationship. */
function renderCardinality(self: DiagramInternals, connector: ErConnector, end: 'source' | 'target', labelText: string) {
  return html` <label
      >${labelText}
      <select
        @change=${(e: Event) =>
          self.updateRelationship(connector.id, {
            [end === 'source' ? 'sourceCard' : 'targetCard']: (
              e.target as HTMLSelectElement
            ).value as ErCardinality,
          })}
      >
        ${ER_CARDINALITIES.map(
          (c) =>
            html`<option
              value=${c}
              ?selected=${c === erCardinalityOf(connector, end)}
            >
              ${c}
            </option>`,
        )}
      </select>
    </label>`;
}

/** Renders the relationship editor popover. */
function renderEdgeEditor(self: DiagramInternals, editor: Extract<ErEditorState, { kind: 'edge' }>, close: () => void, keys: EditorKeys) {
  const connector = self.model.connectors.find((c) => c.id === editor.id);
  if (!connector) return '';
  const card = (end: 'source' | 'target', labelText: string) => renderCardinality(self, connector, end, labelText);
  return html`<div
    class="er-editor"
    role="dialog"
    aria-label=${self.extras.getText('editor.relationship', 'Edit relationship')}
    style=${getEditorStyle(self as unknown as DiagramHost, editor)}
    @keydown=${keys}
  >
    ${card('source', self.extras.getText('editor.fromEnd', 'From end'))}${card('target', self.extras.getText('editor.toEnd', 'To end'))}
    <label
      >${self.extras.getText('editor.name', 'Name')}
      <input
        type="text"
        .value=${typeof connector.data?.label === 'string' ? connector.data.label : ''}
        @change=${(e: Event) =>
          self.updateRelationship(connector.id, {
            label: (e.target as HTMLInputElement).value,
          })}
      />
    </label>
    <label class="inline"
      ><input
        type="checkbox"
        ?checked=${connector.data?.identifying !== false}
        @change=${(e: Event) =>
          self.updateRelationship(connector.id, {
            identifying: (e.target as HTMLInputElement).checked,
          })}
      />
      ${self.extras.getText('editor.identifying', 'Identifying')}</label
    >
    <button
      type="button"
      @click=${() => self.removeRelationship(connector.id)}
    >
      ${self.extras.getText('editor.delete', 'Delete')}
    </button>
    <button type="button" @click=${close}>${self.extras.getText('editor.close', 'Close')}</button>
  </div>`;
}

/** Renders the table editor popover. */
function renderTableEditor(self: DiagramInternals, editor: Extract<ErEditorState, { kind: 'table' }>, node: DiagramNode, close: () => void, keys: EditorKeys) {
  return html`<div
    class="er-editor"
    role="dialog"
    aria-label=${self.extras.getText('editor.table', 'Edit table')}
    style=${getEditorStyle(self as unknown as DiagramHost, editor)}
    @keydown=${keys}
  >
    <label
      >${self.extras.getText('editor.tableName', 'Table name')}
      <input
        type="text"
        .value=${nodeLabel(node)}
        @input=${(e: Event) =>
          self.renameTable(
            node.id,
            (e.target as HTMLInputElement).value,
            false,
          )}
      />
    </label>
    <button type="button" @click=${() => self.addColumn(node.id)}>
      ${self.extras.getText('editor.addColumn', 'Add column')}
    </button>
    <button
      type="button"
      @click=${() => {
        self.commitSelection([node.id], [], 'user');
        self.removeSelection();
      }}
    >
      ${self.extras.getText('editor.deleteTable', 'Delete table')}
    </button>
    <button type="button" @click=${close}>${self.extras.getText('editor.close', 'Close')}</button>
  </div>`;
}

type ErColumn = ReturnType<typeof erColumnsOfNode>[number];
type ColumnFlag = 'pk' | 'fk' | 'unique' | 'nullable';

/** Renders one checkbox flag (PK, FK, unique, nullable) of a column. */
function renderColumnFlag(self: DiagramInternals, node: DiagramNode, column: ErColumn, key: ColumnFlag, text: string) {
  return html` <label class="inline"
      ><input
        type="checkbox"
        ?checked=${column[key] === true}
        @change=${(e: Event) =>
          self.updateColumn(node.id, column.id, {
            [key]: (e.target as HTMLInputElement).checked,
          })}
      />
      ${text}</label
    >`;
}

/** Renders the SQL type select of a column. */
function renderColumnType(self: DiagramInternals, node: DiagramNode, column: ErColumn) {
  const types = ER_SQL_TYPES.includes(column.type)
    ? ER_SQL_TYPES
    : [column.type, ...ER_SQL_TYPES];
  return html`
    <label
      >${self.extras.getText('editor.type', 'Type')}
      <select
        @change=${(e: Event) =>
          self.updateColumn(node.id, column.id, {
            type: (e.target as HTMLSelectElement).value,
          })}
      >
        ${types.map(
          (t) =>
            html`<option value=${t} ?selected=${t === column.type}>
              ${t}
            </option>`,
        )}
      </select>
    </label>
  `;
}

/** Renders the move up, move down and remove buttons of a column. */
function renderColumnActions(self: DiagramInternals, node: DiagramNode, column: ErColumn) {
  return html`
    <button
      type="button"
      aria-label=${self.extras.getText('editor.moveColumnUp', 'Move column up')}
      @click=${() => self.moveColumn(node.id, column.id, -1)}
    >
      ${self.extras.getText('editor.up', 'Up')}
    </button>
    <button
      type="button"
      aria-label=${self.extras.getText('editor.moveColumnDown', 'Move column down')}
      @click=${() => self.moveColumn(node.id, column.id, 1)}
    >
      ${self.extras.getText('editor.down', 'Down')}
    </button>
    <button type="button" @click=${() => self.removeColumn(node.id, column.id)}>
      ${self.extras.getText('editor.remove', 'Remove')}
    </button>
  `;
}

/** Renders the column editor popover. */
function renderColumnEditor(self: DiagramInternals, editor: Extract<ErEditorState, { kind: 'column' }>, node: DiagramNode, close: () => void, keys: EditorKeys) {
  const column = erColumnsOfNode(node).find((c) => c.id === editor.columnId);
  if (!column) return '';
  const flag = (key: ColumnFlag, text: string) => renderColumnFlag(self, node, column, key, text);
  return html`<div
    class="er-editor"
    role="dialog"
    aria-label=${self.extras.getText('editor.column', 'Edit column')}
    style=${getEditorStyle(self as unknown as DiagramHost, editor)}
    @keydown=${keys}
  >
    <label
      >${self.extras.getText('editor.columnName', 'Column name')}
      <input
        type="text"
        .value=${column.name}
        @input=${(e: Event) =>
          self.updateColumn(
            node.id,
            column.id,
            { name: (e.target as HTMLInputElement).value },
            false,
          )}
      />
    </label>
    ${renderColumnType(self, node, column)}
    ${flag('pk', self.extras.getText('editor.pk', 'PK'))}${flag('fk', self.extras.getText('editor.fk', 'FK'))}
    ${flag('unique', self.extras.getText('editor.unique', 'Unique'))}${flag('nullable', self.extras.getText('editor.nullable', 'Nullable'))}
    ${renderColumnActions(self, node, column)}
    <button type="button" @click=${close}>${self.extras.getText('editor.close', 'Close')}</button>
  </div>`;
}

export function render(host: WarDiagram, slot?: string) {
  const self = internal(host);
  if (slot === 'effect') return renderEffect(self);
  const editor = self.editor;
  if (!editor) return '';
  const close = () => {
    self.editor = undefined;
  };
  const keys = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === 'Escape' || event.key === 'Enter') {
      event.preventDefault();
      close();
      host.shadowRoot?.querySelector<SVGElement>('svg')?.focus();
    }
  };
  if (editor.kind === 'edge') return renderEdgeEditor(self, editor, close, keys);
  const node = self.model.getNode(editor.nodeId);
  if (!node) return '';
  if (editor.kind === 'table') return renderTableEditor(self, editor, node, close, keys);
  return renderColumnEditor(self, editor, node, close, keys);
}
