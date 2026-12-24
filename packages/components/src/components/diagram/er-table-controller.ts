/**
 * Keeps collapsed tables sized and draws the table extras inside each node
 * after the diagram renders.
 */
import { renderSvgTitle } from '../../base/svg-title.js';
import { ER_HEADER_HEIGHT, ER_NODE_TYPE, ER_ROW_HEIGHT, erColumnsOf, type ErColumn } from '@warlockcode/warui-core/diagram/er';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { html, render, svg } from 'lit';
import type { WarFeatureController } from '../../base/features.js';
import type { DiagramHost } from './diagram-host.js';
import { computeShifts, getShownColumns, isCollapsible, measureTable } from './er-collapse.js';
import { getColorConflicts, resolveTableColors, resolveTextColor } from './er-colors.js';

const isTable = (node: DiagramNode) => node.type === ER_NODE_TYPE;

/** Expands or collapses a table and moves the tables below it. */
export function toggleTable(host: DiagramHost, id: string): void {
  const node = host.model.getNode(id);
  if (!node) return;
  const expanded = node.data?.expanded !== true;
  const next = { ...node, data: { ...node.data, expanded } };
  const size = measureTable(next, host.tableOptions?.collapsedColumns ?? 0);
  host.setSnapshot();
  for (const moved of computeShifts(node, host.model.nodes, size.height))
    host.model.updateNode(moved.id, { y: moved.y });
  host.model.updateNode(id, { ...size, data: next.data });
  host.requestUpdate();
  host.emit('table-toggle', { id, expanded });
}

export class TableExtras implements WarFeatureController {
  #colors = new Map<string, string>();
  #report = '';
  #legend: HTMLElement | undefined;
  #isSized = false;

  constructor(private readonly host: DiagramHost) {}

  // Lit's own controller hooks: the diagram's `updated` does not forward to features.
  hostUpdate() {
    const limit = this.host.tableOptions?.collapsedColumns ?? 0;
    // A table that was never collapsed keeps whatever size it has.
    if (limit || this.#isSized) this.#updateSizes(limit);
    this.#isSized = limit > 0;
    this.#applyColors();
  }

  hostUpdated() {
    for (const element of this.host.shadowRoot?.querySelectorAll<SVGGElement>('.er-node') ?? []) {
      const node = this.host.model.getNode(element.getAttribute('data-node-id') ?? '');
      if (node) this.#renderExtras(element, node);
    }
    this.#renderLegend();
  }

  #updateSizes(limit: number) {
    for (const node of this.host.model.nodes.filter(isTable)) {
      const size = measureTable(node, limit);
      if (size.height !== node.height || JSON.stringify(size.ports) !== JSON.stringify(node.ports))
        this.host.model.updateNode(node.id, size);
    }
  }

  #applyColors() {
    const { colors, autoColors } = this.host.tableOptions ?? {};
    const ids = this.host.model.nodes.filter(isTable).map((n) => n.id);
    const connectors = this.host.model.connectors;
    this.#colors = autoColors
      ? resolveTableColors(ids, connectors, colors)
      : new Map(ids.flatMap((id) => (colors?.[id] ? [[id, colors[id]] as const] : [])));
    if (!autoColors && !colors) return;
    const detail = { colors: Object.fromEntries(this.#colors), conflicts: getColorConflicts(this.#colors, connectors) };
    const report = JSON.stringify(detail);
    if (report === this.#report) return;
    this.#report = report;
    this.host.emit('table-colors', detail);
  }

  #renderExtras(element: SVGGElement, node: DiagramNode) {
    const wanted = this.#colors.get(node.id);
    // The browser's own parser decides what is a colour: no url() or var() gets through.
    const color = wanted && globalThis.CSS?.supports?.('color', wanted) !== false && !/url|var\(/i.test(wanted) ? wanted : undefined;
    element.toggleAttribute('data-table-color', Boolean(color));
    element.style.setProperty('--war-er-table-color', color ?? null);
    element.style.setProperty('--war-er-table-text', (color && resolveTextColor(element, color)) || null);
    let layer = element.querySelector<SVGGElement>(':scope > .war-er-extras');
    if (!layer) {
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.classList.add('war-er-extras');
      element.append(layer);
    }
    const limit = this.host.tableOptions?.collapsedColumns ?? 0;
    const shown = getShownColumns(node, limit);
    render(svg`${this.#renderNotes(node, shown)}${isCollapsible(node, limit) ? this.#renderToggle(node, shown) : ''}`, layer);
  }

  #renderNotes(node: DiagramNode, shown: readonly ErColumn[]) {
    const notes = new Set(this.host.tableOptions?.notes);
    const marker = (x: number, y: number, label: string) =>
      svg`<circle class="war-er-note" part="note" cx=${x} cy=${y} r="4" role="img" aria-label=${label}>${renderSvgTitle(label)}</circle>`;
    const table = notes.has(node.id)
      ? marker(node.x + node.width - 14, node.y + ER_HEADER_HEIGHT / 2, this.host.extras.t('table.note'))
      : '';
    const columns = shown.map((column, index) =>
      notes.has(`${node.id}/${column.id}`)
        ? marker(node.x + 5, node.y + ER_HEADER_HEIGHT + index * ER_ROW_HEIGHT + ER_ROW_HEIGHT / 2, this.host.extras.t('table.columnNote', { column: column.name }))
        : '',
    );
    return [table, ...columns];
  }

  #renderToggle(node: DiagramNode, shown: readonly ErColumn[]) {
    const expanded = node.data?.expanded === true;
    const hidden = erColumnsOf(node).length - shown.length;
    const key = expanded ? 'table.showLess' : 'table.showMore';
    const label = this.host.extras.t(key, { count: hidden });
    const name = this.host.extras.t(`${key}Columns`, { count: hidden });
    const y = node.y + ER_HEADER_HEIGHT + shown.length * ER_ROW_HEIGHT;
    const press = (event: Event) => {
      event.stopPropagation();
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
      }
      toggleTable(this.host, node.id);
    };
    const hold = (event: Event) => event.stopPropagation();
    return svg`<g class="war-er-toggle" part="table-toggle" role="button" tabindex="0" aria-expanded=${expanded ? 'true' : 'false'}
      aria-label=${name} @click=${press} @keydown=${press} @pointerdown=${hold} @dblclick=${hold}>
      <rect x=${node.x + 2} y=${y + 1} width=${node.width - 4} height=${ER_ROW_HEIGHT - 2} rx="4"></rect>
      <text x=${node.x + node.width / 2} y=${y + ER_ROW_HEIGHT / 2}>${label}</text>
    </g>`;
  }

  #renderLegend() {
    const text = this.host.tableOptions?.flowLegend;
    const frame = this.host.shadowRoot?.querySelector('.frame');
    if (!frame || (!text && !this.#legend)) return;
    if (this.#legend?.parentNode !== frame) {
      this.#legend = document.createElement('div');
      frame.append(this.#legend);
    }
    render(
      text
        ? html`<div class="war-er-legend" part="legend"><svg width="32" height="8" aria-hidden="true"><line x1="0" y1="4" x2="32" y2="4"></line></svg>${
            typeof text === 'string' ? text : this.host.extras.t('flow.legend')
          }</div>`
        : '',
      this.#legend,
    );
  }
}
