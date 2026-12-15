import { html } from 'lit';
import type { WarMultiSelect } from '../war-multi-select.js';

interface Internals {
  columnPath: unknown[];
  model: { has(id: unknown): boolean };
}

/** Cascading columns of the tree along the open path (F21). */
export function render(host: WarMultiSelect) {
  const inner = host as unknown as Internals;
  return html`<div part="columns" role="presentation">
    ${host.columns(inner.columnPath).map(
      (col, depth) =>
        html`<div part="column" role="group" data-depth=${depth}>
          ${col.map((node) => {
            const has = Boolean(node.children?.length);
            const selected = inner.model.has(node.id);
            return html`<button
              part=${selected
                ? 'column-node column-node-selected'
                : 'column-node'}
              type="button"
              ?disabled=${node.disabled}
              aria-selected=${String(selected)}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => {
                if (has)
                  inner.columnPath = [
                    ...inner.columnPath.slice(0, depth),
                    node.id,
                  ];
                else if (selected) host.deselect(node.id);
                else host.select(node.id);
              }}
            >
              ${node.label ?? String(node.id)}${has ? ' ›' : ''}
            </button>`;
          })}
        </div>`,
    )}
  </div>`;
}
