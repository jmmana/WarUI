import { nothing, html } from 'lit';

import { type FacetPanelContext, dayInput } from './facets-panel-context.js';
import type { WarDataViewFacet, WarDataViewFacetValue, WarDataViewTagValue, WarDataViewRangeValue, WarDataViewDateValue } from './facets-types.js';
import { countOptions, DEFAULT_PRESETS, dateBounds } from './facets-matching.js';
import type { WarDataViewItem } from './types-source.js';

/** Computes input for facetBody. */
export function computeInput(label: string, low: number, high: number, facet: WarDataViewFacet, range: WarDataViewRangeValue, format: (value: number) => string, ctx: FacetPanelContext, id: string) {
  return (name: 'min' | 'max') => html`<input
        type="number"
        part=${`facet-range-${name}`}
        aria-label=${`${label} ${name === 'min' ? 'minimum' : 'maximum'}`}
        min=${low}
        max=${high}
        step=${facet.step ?? 1}
        .value=${range[name] === undefined ? '' : String(range[name])}
        placeholder=${format(name === 'min' ? low : high)}
        ?disabled=${low === high}
        @change=${(event: Event) => {
      const text = (event.target as HTMLInputElement).value;
      const next = {
        ...range,
        [name]: text === '' ? undefined : Number(text),
      };
      if (next.min !== undefined &&
        next.max !== undefined &&
        next.min > next.max) {
        ctx.search[`${id}:error`] = 'Minimum must not exceed maximum';
        ctx.rerender();
        return;
      }
      delete ctx.search[`${id}:error`];
      ctx.set(
        facet,
        next.min === undefined && next.max === undefined ? null : next
      );
    } }
      />`;
}

/** Computes nums for facetBody. */
export function computeNums(items: WarDataViewItem[], facet: WarDataViewFacet, ctx: FacetPanelContext, id: string, value: WarDataViewFacetValue | undefined) {
  const nums = items
    .map((i) => i[facet.field])
    .filter((v) => v !== null && v !== '' && Number.isFinite(Number(v)))
    .map(Number);
  const serverRange = ctx.server?.[id]?.range;
  const low = serverRange?.min ?? facet.min ?? (nums.length ? Math.min(...nums) : 0);
  const high = serverRange?.max ?? facet.max ?? (nums.length ? Math.max(...nums) : 0);
  const range = (value as WarDataViewRangeValue | undefined) ?? {};
  const format = facet.formatValue ?? String;
  const invalid = range.min !== undefined &&
    range.max !== undefined &&
    range.min > range.max;
  const buckets = serverRange?.buckets
    ? serverRange.buckets.map((count) => ({ count, dim: false }))
    : facet.showHistogram
      ? Array.from({ length: facet.bucketCount ?? 10 }, (_, i) => {
        const size = (high - low) / (facet.bucketCount ?? 10) || 1;
        const from = low + i * size;
        const count = nums.filter(
          (n) => n >= from &&
            (n < from + size ||
              (i === (facet.bucketCount ?? 10) - 1 && n <= from + size))
        ).length;
        const dim = (range.min !== undefined && from + size < range.min) ||
          (range.max !== undefined && from > range.max);
        return { count, dim };
      })
      : [];
  const peak = Math.max(1, ...buckets.map((b) => b.count));
  return { low, high, range, format, buckets, peak, invalid };
}

/** Computes date for facetBody. */
export function computeDate(value: WarDataViewFacetValue | undefined, facet: WarDataViewFacet, id: string, ctx: FacetPanelContext, now: Date) {
  const date = (value as WarDataViewDateValue | undefined) ?? {};
  return html`<div part="facet-body">
    <ul part="facet-options">
      ${(facet.presets ?? DEFAULT_PRESETS).map(
    (preset) => html`<li part="facet-option">
            <label
              ><input
                type="radio"
                name=${`preset-${id}`}
                .checked=${date.preset === preset.id}
                @change=${() => ctx.set(facet, { preset: preset.id })}
              />
              ${preset.label}${ctx.server?.[id]?.presets
        ? html` <span part="facet-count"
                      >${ctx.server[id].presets.find((p) => p.presetId === preset.id)?.count ?? 0}</span
                    >`
        : nothing}</label
            >
          </li>`
  )}
    </ul>
    ${dayInput(facet, 'from', date, ctx)} ${dayInput(facet, 'to', date, ctx)}
    ${date.preset
      ? html`<span part="facet-range-note"
            >${(() => {
          const b = dateBounds(date, facet, now);
          return `${b.from ?? ''} – ${b.to ?? ''}`;
        })()}</span
          >`
      : nothing}
  </div>`;
}

/** Computes selected for facet body for facetBody. */
export function computeSelectedForFacetBody(facet: WarDataViewFacet, value: WarDataViewFacetValue | undefined, ctx: FacetPanelContext, id: string, items: WarDataViewItem[]) {
  const selected = facet.type === 'tag'
    ? ((value as WarDataViewTagValue | undefined)?.values ?? [])
    : ((value as string[] | undefined) ?? []);
  const mode = (value as WarDataViewTagValue | undefined)?.mode ??
    facet.matchMode ??
    'any';
  const remote = ctx.server?.[id]?.options;
  const all = remote
    ? countOptions(
      [],
      {
        ...facet,
        options: remote.map((o) => ({ value: o.value, label: o.label })),
      },
      selected
    ).map((o) => ({
      ...o,
      count: remote.find((r) => r.value === o.value)?.count ?? 0,
    }))
    : countOptions(items, facet, selected);
  const query = (ctx.search[id] ?? '').toLowerCase();
  const searchable = (facet.type === 'tag' && facet.typeahead) || all.length > 500;
  const matching = query
    ? all.filter((o) => o.label.toLowerCase().includes(query))
    : all;
  const limit = facet.limit ?? facet.maxVisibleTags;
  const shown = limit && !ctx.expanded.has(id) && !query
    ? matching.filter((o, i) => i < limit || selected.includes(o.value))
    : matching;
  const toggle = (optionValue: string): void => {
    const next = selected.includes(optionValue)
      ? selected.filter((v) => v !== optionValue)
      : [...selected, optionValue];
    ctx.set(facet, facet.type === 'tag' ? { values: next, mode } : next);
  };
  return { searchable, selected, mode, shown, toggle, limit, matching, query };
}
