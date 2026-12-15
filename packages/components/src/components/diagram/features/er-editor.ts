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
import type { DiagramNode, DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import type { WarDiagram } from '../war-diagram.js';
import type { DiagramInternals } from './internals.js';

const internal = (host: WarDiagram) => host as unknown as DiagramInternals;

function nodeLabel(node: DiagramNode): string {
  const data = node.data as Record<string, unknown> | undefined;
  return typeof data?.label === 'string' && data.label.length > 0
    ? data.label
    : node.id;
}

export function render(host: WarDiagram, slot?: string) {
  const self = internal(host);
  if (slot === 'effect') {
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
  if (editor.kind === 'edge') {
    const connector = self.model.connectors.find((c) => c.id === editor.id);
    if (!connector) return '';
    const card = (end: 'source' | 'target', labelText: string) =>
      html` <label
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
    return html`<div
      class="er-editor"
      role="dialog"
      aria-label="Edit relationship"
      style=${self.editorStyle(editor)}
      @keydown=${keys}
    >
      ${card('source', 'From end')}${card('target', 'To end')}
      <label
        >Name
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
        Identifying</label
      >
      <button
        type="button"
        @click=${() => self.removeRelationship(connector.id)}
      >
        Delete
      </button>
      <button type="button" @click=${close}>Close</button>
    </div>`;
  }
  const node = self.model.getNode(editor.nodeId);
  if (!node) return '';
  if (editor.kind === 'table') {
    return html`<div
      class="er-editor"
      role="dialog"
      aria-label="Edit table"
      style=${self.editorStyle(editor)}
      @keydown=${keys}
    >
      <label
        >Table name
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
        Add column
      </button>
      <button
        type="button"
        @click=${() => {
          self.commitSelection([node.id], [], 'user');
          self.removeSelection();
        }}
      >
        Delete table
      </button>
      <button type="button" @click=${close}>Close</button>
    </div>`;
  }
  const column = erColumnsOfNode(node).find((c) => c.id === editor.columnId);
  if (!column) return '';
  const types = ER_SQL_TYPES.includes(column.type)
    ? ER_SQL_TYPES
    : [column.type, ...ER_SQL_TYPES];
  const flag = (key: 'pk' | 'fk' | 'unique' | 'nullable', text: string) =>
    html` <label class="inline"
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
  return html`<div
    class="er-editor"
    role="dialog"
    aria-label="Edit column"
    style=${self.editorStyle(editor)}
    @keydown=${keys}
  >
    <label
      >Column name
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
    <label
      >Type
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
    ${flag('pk', 'PK')}${flag('fk', 'FK')}${flag('unique', 'Unique')}${flag('nullable', 'Nullable')}
    <button
      type="button"
      aria-label="Move column up"
      @click=${() => self.moveColumn(node.id, column.id, -1)}
    >
      Up
    </button>
    <button
      type="button"
      aria-label="Move column down"
      @click=${() => self.moveColumn(node.id, column.id, 1)}
    >
      Down
    </button>
    <button
      type="button"
      @click=${() => self.removeColumn(node.id, column.id)}
    >
      Remove
    </button>
    <button type="button" @click=${close}>Close</button>
  </div>`;
}
