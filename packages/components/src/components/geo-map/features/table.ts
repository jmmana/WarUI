/* The sortable data table: the text alternative of the map. */
import { html, nothing, type TemplateResult } from 'lit';
import { formatGeoValue } from '../geo-map-data.js';
import { getRows, type GeoRow } from '../geo-map-rows.js';
import type { GeoMapHost } from '../geo-map-host.js';
export { tableStyles as styles } from '../geo-map-table-styles.js';

type Column = keyof GeoRow;

interface TableState {
  column: Column | '';
  direction: 1 | -1;
  shown: number;
}

const PAGE = 200;
const states = new WeakMap<object, TableState>();

/** The sort and length of one map's table. */
function getState(host: GeoMapHost): TableState {
  let state = states.get(host);
  if (!state)
    states.set(host, (state = { column: '', direction: 1, shown: PAGE }));
  return state;
}

/** Rows in the chosen order; rows without a value go last. */
function getSortedRows(host: GeoMapHost, rows: GeoRow[]): GeoRow[] {
  const { column, direction } = getState(host);
  if (!column) return rows;
  const collator = new Intl.Collator(host.resolvedLocale, { numeric: true });
  return [...rows].sort((a, b) => {
    const x = a[column];
    const y = b[column];
    if (x === undefined || y === undefined)
      return Number(x === undefined) - Number(y === undefined);
    return typeof x === 'number' && typeof y === 'number'
      ? (x - y) * direction
      : collator.compare(String(x), String(y)) * direction;
  });
}

/** A column header that sorts. */
function renderHeader(
  host: GeoMapHost,
  column: Column,
  label: string,
): TemplateResult {
  const state = getState(host);
  const isSorted = state.column === column;
  return html`<th
    scope="col"
    aria-sort=${
      isSorted ? (state.direction > 0 ? 'ascending' : 'descending') : 'none'
    }
  >
    <button
      type="button"
      @click=${() => {
        state.direction = isSorted ? (-state.direction as 1 | -1) : 1;
        state.column = column;
        host.requestUpdate();
      }}
    >
      ${label}<span aria-hidden="true"
        >${isSorted ? (state.direction > 0 ? ' ▲' : ' ▼') : ''}</span
      >
    </button>
  </th>`;
}

/** The table and the button that shows more rows. */
export function render(host: GeoMapHost): TemplateResult {
  const state = getState(host);
  const rows = getSortedRows(host, getRows(host));
  return html`<div class="table-box" tabindex="0">
    <table part="table">
      <caption class="sr-only">
        ${host.label || host.heading || host.formatText('geoMapLabel')}
      </caption>
      <thead>
        <tr>
          ${renderHeader(host, 'name', host.formatText('geoMapName'))}
          ${renderHeader(host, 'kind', host.formatText('geoMapKind'))}
          ${renderHeader(host, 'value', host.formatText('geoMapValue'))}
        </tr>
      </thead>
      <tbody>
        ${rows.slice(0, state.shown).map(
          (row) =>
            html`<tr>
              <th scope="row"><bdi>${row.name}</bdi></th>
              <td>${row.kind}</td>
              <td><bdi>${formatGeoValue(host, row.value)}</bdi></td>
            </tr>`,
        )}
      </tbody>
    </table>
    ${
      rows.length > state.shown
        ? html`<button
            type="button"
            @click=${() => {
              state.shown += PAGE;
              host.requestUpdate();
            }}
          >
            ${host.formatText('geoMapMore')}
          </button>`
        : nothing
    }
  </div>`;
}
