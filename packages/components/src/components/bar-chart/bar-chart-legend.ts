/** Interactive legend of `war-bar-chart`. */
import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { WarBarChartLegend } from './bar-chart-types.js';

export interface LegendEntry {
  index: number;
  label: string;
  color: string;
  group?: string;
  hidden: boolean;
  /** Hovered in the plot or highlighted from outside. */
  active?: boolean;
  value?: string;
}

/** Merges the `responsive` rules matching a width, in order. */
export function responsiveLegend(
  options: WarBarChartLegend,
  width: number,
): WarBarChartLegend {
  return (options.responsive ?? []).reduce<WarBarChartLegend>(
    (merged, rule) =>
      width <= (rule.maxWidth ?? Infinity) && width >= (rule.minWidth ?? 0)
        ? { ...merged, ...rule.options }
        : merged,
    options,
  );
}

type LegendActions = {
  select: (index: number) => void;
  highlight: (index: number | undefined) => void;
  page?: number;
  setPage?: (page: number) => void;
};

/** Renders the marker, text and value of one legend entry. */
function renderEntryContent(entry: LegendEntry, options: WarBarChartLegend) {
  const text = options.formatter?.(entry.label, entry.index) ?? entry.label;
  if (options.renderEntry)
    return options.renderEntry({
      label: text,
      index: entry.index,
      color: entry.color,
      visible: !entry.hidden,
      value: entry.value,
    });
  return html`${
      options.renderMarker
        ? html`<span class="marker"
            >${options.renderMarker({
              label: entry.label,
              color: entry.color,
              hidden: entry.hidden,
            })}</span
          >`
        : html`<span
            class="swatch ${options.marker ?? 'square'}"
            style=${cssomStyle({ background: entry.color })}
          ></span>`
    }<span
      class="legend-text"
      title=${options.maxLabelWidth ? text : nothing}
      style=${cssomStyle({
        'max-width': options.maxLabelWidth ? `${options.maxLabelWidth}px` : '',
      })}
      >${text}</span
    >${
      entry.value === undefined
        ? nothing
        : html`<span class="legend-value">${entry.value}</span>`
    }`;
}

/** Renders one legend entry, as a toggle button unless toggling is off. */
function renderEntryItem(
  entry: LegendEntry,
  options: WarBarChartLegend,
  actions: LegendActions,
) {
  const content = renderEntryContent(entry, options);
  return html`<li
    class="${entry.hidden ? 'off' : ''} ${entry.active ? 'active' : ''}"
    @pointerenter=${() => actions.highlight(entry.index)}
    @pointerleave=${() => actions.highlight(undefined)}
  >
    ${
      options.toggle !== false
        ? html`<button
            type="button"
            aria-pressed=${entry.hidden ? 'false' : 'true'}
            @click=${() => actions.select(entry.index)}
            @focus=${() => actions.highlight(entry.index)}
            @blur=${() => actions.highlight(undefined)}
          >
            ${content}
          </button>`
        : content
    }
  </li>`;
}

/** Renders one previous or next page button. */
function renderPageButton(
  actions: LegendActions,
  at: { page: number; pages: number; step: number },
  symbol: string,
  label: string,
) {
  const { page, pages, step } = at;
  return html`<button
    type="button"
    class="pager"
    aria-label=${label}
    ?disabled=${page + step < 0 || page + step >= pages}
    @click=${() => actions.setPage?.(page + step)}
  >
    ${symbol}
  </button>`;
}

/** Creates the inline style of the legend container. */
function createLegendStyle(options: WarBarChartLegend) {
  const px = (value: number | undefined) =>
    value === undefined ? '' : `${value}px`;
  return cssomStyle({
    'column-gap': px(options.itemGap),
    'row-gap': px(options.rowGap),
    padding: px(options.padding),
    'max-width': px(options.maxWidth),
    'max-height': px(options.maxHeight),
    '--war-barchart-legend-gap': px(options.itemGap),
    '--war-barchart-legend-row-gap': px(options.rowGap),
    '--war-barchart-legend-columns': options.columns
      ? String(options.columns)
      : '',
  });
}

/** Arrow keys, Home and End move between the entry buttons. */
export function handleLegendKey(event: KeyboardEvent): void {
  const root = (event.currentTarget as Element).querySelectorAll<HTMLElement>(
    'li > button',
  );
  const buttons = [...root];
  const at = buttons.indexOf(event.target as HTMLElement);
  const rtl = (event.currentTarget as Element).matches(':dir(rtl)');
  const step = {
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
    ArrowDown: 1,
    ArrowUp: -1,
  }[event.key];
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? buttons.length - 1
        : step === undefined
          ? -1
          : (at + step + buttons.length) % buttons.length;
  if (at < 0 || next < 0) return;
  event.preventDefault();
  buttons[next]!.focus();
}

/** Renders the legend. */
export function renderLegend(
  entries: readonly LegendEntry[],
  options: WarBarChartLegend,
  actions: LegendActions,
) {
  const size = options.overflow === 'paginate' ? (options.pageSize ?? 4) : 0;
  const pages = size ? Math.max(1, Math.ceil(entries.length / size)) : 1;
  const page = Math.min(actions.page ?? 0, pages - 1);
  const shown = size ? entries.slice(page * size, (page + 1) * size) : entries;
  const groups = [...new Set(shown.map((e) => e.group))];
  const float = options.floating;
  const vertical = options.orientation === 'vertical' || options.columns;
  const pager = (step: number, symbol: string, label: string) =>
    renderPageButton(actions, { page, pages, step }, symbol, label);
  return html`<div
    class="legend ${options.align ?? 'center'} ${vertical ? 'vertical' : ''} ${
      float ? `floating ${float === true ? 'top-end' : float}` : ''
    } ${options.overflow === 'scroll' ? 'scroll' : ''}"
    part="legend"
    role="group"
    aria-label=${options.title ?? 'Legend'}
    style=${createLegendStyle(options)}
    @keydown=${handleLegendKey}
  >
    ${
      options.title
        ? html`<strong class="legend-title">${options.title}</strong>`
        : nothing
    }
    ${groups.map(
      (group) =>
        html`${group ? html`<em class="legend-group">${group}</em>` : nothing}
          <ul class=${options.columns ? 'columns' : ''}>
            ${shown
              .filter((e) => e.group === group)
              .map((entry) => renderEntryItem(entry, options, actions))}
          </ul>`,
    )}
    ${
      pages > 1
        ? html`<span class="legend-pages">
            ${pager(-1, '‹', 'Previous legend page')} ${page + 1}/${pages}
            ${pager(1, '›', 'Next legend page')}
          </span>`
        : nothing
    }
  </div>`;
}
