import { html, nothing, type TemplateResult } from 'lit';
import { resolveFirstDay, weekBounds, type WeekDay } from './i18ncalendar.js';
import type { WarDataViewItem, WarDataViewServerFacet } from './types.js';

export interface WarDataViewFacetOption {
  value: string;
  label?: string;
}
export interface WarDataViewFacetPreset {
  id: string;
  label: string;
}
export interface WarDataViewFacet {
  id?: string;
  field: string;
  label?: string;
  type: 'checkbox' | 'range' | 'date' | 'tag';
  /** Fixed options; derived from the data when omitted. */
  options?: WarDataViewFacetOption[];
  showCounts?: boolean;
  sortOptionsBy?:
    'count' | 'label' | ((a: FacetOptionCount, b: FacetOptionCount) => number);
  /** Shows the top N options with a Show more button. */
  limit?: number;
  /** Offers null values as an (Empty) option. */
  includeEmpty?: boolean;
  /** Counts ignore this facet own selection so siblings stay selectable (default true). */
  disjunctive?: boolean;
  collapsed?: boolean;
  min?: number;
  max?: number;
  step?: number;
  showHistogram?: boolean;
  bucketCount?: number;
  inclusive?: boolean;
  formatValue?: (value: number) => string;
  presets?: WarDataViewFacetPreset[];
  timeZone?: string;
  granularity?: 'day' | 'month';
  /** 'auto' (default) uses the locale; 1 = Monday .. 7 = Sunday. */
  firstDayOfWeek?: 'auto' | WeekDay;
  weekendDays?: number[];
  showWeekNumbers?: boolean;
  /** Locale for week rules; defaults to the view locale. */
  weekLocale?: string;
  matchMode?: 'any' | 'all';
  allowMatchModeToggle?: boolean;
  typeahead?: boolean;
  maxVisibleTags?: number;
  /** Merges tags that differ only by case. */
  caseInsensitiveTags?: boolean;
}
export interface FacetOptionCount {
  value: string;
  label: string;
  count: number;
}
export interface WarDataViewRangeValue {
  min?: number;
  max?: number;
}
export interface WarDataViewDateValue {
  preset?: string;
  from?: string;
  to?: string;
}
export interface WarDataViewTagValue {
  values: string[];
  mode?: 'any' | 'all';
}
export type WarDataViewFacetValue =
  string[] | WarDataViewRangeValue | WarDataViewDateValue | WarDataViewTagValue;
export interface WarDataViewFilterChange {
  filters: Record<string, WarDataViewFacetValue>;
  previousFilters: Record<string, WarDataViewFacetValue>;
  source: 'user' | 'api';
}

export const EMPTY = '\u0000empty';
export { facetId } from './features.js';
import { facetId } from './features.js';

export const DEFAULT_PRESETS: WarDataViewFacetPreset[] = [
  { id: 'today', label: 'Today' },
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'thisMonth', label: 'This month' },
];

/** Normalized string values of an item for a facet; arrays expand, duplicates collapse. */
export function facetValues(
  item: WarDataViewItem,
  facet: WarDataViewFacet,
): string[] {
  const raw = item[facet.field];
  const list = Array.isArray(raw) ? raw : [raw];
  const out = new Set<string>();
  for (const value of list) {
    if (value === null || value === undefined || value === '') {
      if (facet.includeEmpty) out.add(EMPTY);
      continue;
    }
    const text =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
        ? String(value)
        : '';
    if (text)
      out.add(
        facet.type === 'tag' && facet.caseInsensitiveTags
          ? text.toLowerCase()
          : text,
      );
  }
  return [...out];
}

/** Day key (YYYY-MM-DD) of a date-like value in a time zone; null when invalid. */
export function dayKey(value: unknown, timeZone = 'UTC'): string | null {
  const date =
    value instanceof Date
      ? value
      : typeof value === 'number' || typeof value === 'string'
        ? new Date(value)
        : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function shiftDay(key: string, days: number): string {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Inclusive from/to day keys of a date selection; an open end is undefined. */
export function dateBounds(
  value: WarDataViewDateValue,
  facet: WarDataViewFacet,
  now: Date,
): { from?: string; to?: string } {
  const today = dayKey(now, facet.timeZone) ?? '';
  switch (value.preset) {
    case 'today':
      return { from: today, to: today };
    case 'last7':
      return { from: shiftDay(today, -6), to: today };
    case 'last30':
      return { from: shiftDay(today, -29), to: today };
    case 'thisWeek':
      return weekBounds(
        today,
        resolveFirstDay(facet.weekLocale ?? 'en-US', facet.firstDayOfWeek),
      );
    case 'thisMonth':
      return { from: `${today.slice(0, 8)}01`, to: today };
    default:
      return { from: value.from, to: value.to };
  }
}

export function isFacetActive(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.values)
    ? v.values.length > 0
    : Object.values(v).some((x) => x !== undefined && x !== '');
}

export function matchesFacet(
  item: WarDataViewItem,
  facet: WarDataViewFacet,
  value: unknown,
  now: Date,
): boolean {
  if (!isFacetActive(value)) return true;
  if (facet.type === 'checkbox') {
    const wanted = value as string[];
    return facetValues(item, facet).some((v) => wanted.includes(v));
  }
  if (facet.type === 'tag') {
    const tag = value as WarDataViewTagValue;
    const have = facetValues(item, facet);
    const wanted = facet.caseInsensitiveTags
      ? tag.values.map((v) => v.toLowerCase())
      : tag.values;
    return (tag.mode ?? facet.matchMode ?? 'any') === 'all'
      ? wanted.every((v) => have.includes(v))
      : wanted.some((v) => have.includes(v));
  }
  if (facet.type === 'range') {
    const range = value as WarDataViewRangeValue;
    const number = Number(item[facet.field]);
    if (
      item[facet.field] === null ||
      item[facet.field] === '' ||
      !Number.isFinite(number)
    )
      return false;
    const inclusive = facet.inclusive !== false;
    const low =
      range.min === undefined ||
      (inclusive ? number >= range.min : number > range.min);
    const high =
      range.max === undefined ||
      (inclusive ? number <= range.max : number < range.max);
    return low && high;
  }
  const key = dayKey(item[facet.field], facet.timeZone);
  if (!key) return false;
  const { from, to } = dateBounds(value as WarDataViewDateValue, facet, now);
  const cut = facet.granularity === 'month' ? 7 : 10;
  const at = key.slice(0, cut);
  return (!from || at >= from.slice(0, cut)) && (!to || at <= to.slice(0, cut));
}

/** Options with counts over the given items, ordered per the facet settings. */
export function countOptions(
  items: WarDataViewItem[],
  facet: WarDataViewFacet,
  selected: string[],
): FacetOptionCount[] {
  const counts = new Map<string, number>();
  for (const option of facet.options ?? []) counts.set(option.value, 0);
  for (const item of items)
    for (const value of facetValues(item, facet))
      counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const value of selected) if (!counts.has(value)) counts.set(value, 0);
  const labels = new Map(
    (facet.options ?? []).map((o) => [o.value, o.label ?? o.value]),
  );
  const list = [...counts].map(([value, count]) => ({
    value,
    count,
    label: value === EMPTY ? '(Empty)' : (labels.get(value) ?? value),
  }));
  const by = facet.sortOptionsBy ?? 'count';
  list.sort(
    typeof by === 'function'
      ? by
      : by === 'label'
        ? (a, b) => a.label.localeCompare(b.label)
        : (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );
  return list;
}

export interface FacetPanelContext {
  facets: WarDataViewFacet[];
  state: Record<string, WarDataViewFacetValue>;
  /** Items passing every other facet, used for the counts of the given facet. */
  itemsFor: (facet: WarDataViewFacet) => WarDataViewItem[];
  expanded: Set<string>;
  collapsed: Set<string>;
  search: Record<string, string>;
  set: (facet: WarDataViewFacet, value: WarDataViewFacetValue | null) => void;
  rerender: () => void;
  /** Counts and options supplied by the server; absent entries fall back to local ones. */
  server?: Record<string, WarDataViewServerFacet>;
  countsLoading?: boolean;
  loadOptions?: (facetId: string, query: string) => void;
}

const dayInput = (
  facet: WarDataViewFacet,
  name: 'from' | 'to',
  value: WarDataViewDateValue,
  ctx: FacetPanelContext,
): TemplateResult =>
  html`<label
    >${name === 'from' ? 'From' : 'To'}
    <input
      type="date"
      part=${`facet-date-${name}`}
      .value=${value[name] ?? ''}
      @change=${(event: Event) => {
        const next = {
          ...value,
          preset: undefined,
          [name]: (event.target as HTMLInputElement).value || undefined,
        };
        if (next.from && next.to && next.from > next.to) {
          ctx.set(facet, null);
          return;
        }
        ctx.set(facet, next);
      }}
  /></label>`;

/** Renders the facet panel; all interactivity goes through ctx.set. */
export function renderFacetPanel(
  ctx: FacetPanelContext,
  now: Date,
): TemplateResult | typeof nothing {
  if (!ctx.facets.length) return nothing;
  return html`<div part="facets" role="group" aria-label="Filters">
    ${ctx.facets.map((facet) => {
      const id = facetId(facet);
      const label = facet.label ?? facet.field;
      const open = !ctx.collapsed.has(id);
      const value = ctx.state[id];
      return html`<section
        part="facet"
        data-facet=${id}
        data-type=${facet.type}
      >
        <button
          type="button"
          part="facet-toggle"
          aria-expanded=${String(open)}
          @click=${() => {
            if (open) ctx.collapsed.add(id);
            else ctx.collapsed.delete(id);
            ctx.rerender();
          }}
        >
          ${label}
        </button>
        ${open ? facetBody(facet, id, label, value, ctx, now) : nothing}
      </section>`;
    })}
  </div>`;
}

function facetBody(
  facet: WarDataViewFacet,
  id: string,
  label: string,
  value: WarDataViewFacetValue | undefined,
  ctx: FacetPanelContext,
  now: Date,
): TemplateResult {
  const items = ctx.itemsFor(facet);
  if (facet.type === 'checkbox' || facet.type === 'tag') {
    const selected =
      facet.type === 'tag'
        ? ((value as WarDataViewTagValue | undefined)?.values ?? [])
        : ((value as string[] | undefined) ?? []);
    const mode =
      (value as WarDataViewTagValue | undefined)?.mode ??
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
          selected,
        ).map((o) => ({
          ...o,
          count: remote.find((r) => r.value === o.value)?.count ?? 0,
        }))
      : countOptions(items, facet, selected);
    const query = (ctx.search[id] ?? '').toLowerCase();
    const searchable =
      (facet.type === 'tag' && facet.typeahead) || all.length > 500;
    const matching = query
      ? all.filter((o) => o.label.toLowerCase().includes(query))
      : all;
    const limit = facet.limit ?? facet.maxVisibleTags;
    const shown =
      limit && !ctx.expanded.has(id) && !query
        ? matching.filter((o, i) => i < limit || selected.includes(o.value))
        : matching;
    const toggle = (optionValue: string): void => {
      const next = selected.includes(optionValue)
        ? selected.filter((v) => v !== optionValue)
        : [...selected, optionValue];
      ctx.set(facet, facet.type === 'tag' ? { values: next, mode } : next);
    };
    return html`<div part="facet-body">
      ${
        searchable
          ? html`<input
              type="search"
              part="facet-search"
              aria-label=${`Search ${label}`}
              .value=${ctx.search[id] ?? ''}
              @input=${(event: Event) => {
                ctx.search[id] = (event.target as HTMLInputElement).value;
                ctx.loadOptions?.(id, ctx.search[id]);
                ctx.rerender();
              }}
            />`
          : nothing
      }
      ${
        facet.type === 'tag' && facet.allowMatchModeToggle
          ? html`<select
              part="facet-mode"
              aria-label=${`${label} match mode`}
              @change=${(event: Event) =>
                ctx.set(facet, {
                  values: selected,
                  mode: (event.target as HTMLSelectElement).value as 'any',
                })}
            >
              <option value="any" ?selected=${mode === 'any'}>Match any</option>
              <option value="all" ?selected=${mode === 'all'}>Match all</option>
            </select>`
          : nothing
      }
      <ul part="facet-options">
        ${shown.map(
          (option) =>
            html`<li part="facet-option">
              <label
                ><input
                  type="checkbox"
                  .checked=${selected.includes(option.value)}
                  @change=${() => toggle(option.value)}
                />
                ${option.label}${
                  facet.showCounts === false
                    ? nothing
                    : ctx.countsLoading
                      ? html` <span
                          part="facet-count"
                          aria-label="count loading"
                          >…</span
                        >`
                      : html` <span part="facet-count">${option.count}</span>`
                }</label
              >
            </li>`,
        )}
      </ul>
      ${
        limit && matching.length > limit && !query
          ? html`<button
              type="button"
              part="facet-more"
              @click=${() => {
                if (ctx.expanded.has(id)) ctx.expanded.delete(id);
                else ctx.expanded.add(id);
                ctx.rerender();
              }}
            >
              ${ctx.expanded.has(id) ? 'Show less' : 'Show more'}
            </button>`
          : nothing
      }
    </div>`;
  }
  if (facet.type === 'range') {
    const nums = items
      .map((i) => i[facet.field])
      .filter((v) => v !== null && v !== '' && Number.isFinite(Number(v)))
      .map(Number);
    const serverRange = ctx.server?.[id]?.range;
    const low =
      serverRange?.min ?? facet.min ?? (nums.length ? Math.min(...nums) : 0);
    const high =
      serverRange?.max ?? facet.max ?? (nums.length ? Math.max(...nums) : 0);
    const range = (value as WarDataViewRangeValue | undefined) ?? {};
    const format = facet.formatValue ?? String;
    const invalid =
      range.min !== undefined &&
      range.max !== undefined &&
      range.min > range.max;
    const buckets = serverRange?.buckets
      ? serverRange.buckets.map((count) => ({ count, dim: false }))
      : facet.showHistogram
        ? Array.from({ length: facet.bucketCount ?? 10 }, (_, i) => {
            const size = (high - low) / (facet.bucketCount ?? 10) || 1;
            const from = low + i * size;
            const count = nums.filter(
              (n) =>
                n >= from &&
                (n < from + size ||
                  (i === (facet.bucketCount ?? 10) - 1 && n <= from + size)),
            ).length;
            const dim =
              (range.min !== undefined && from + size < range.min) ||
              (range.max !== undefined && from > range.max);
            return { count, dim };
          })
        : [];
    const peak = Math.max(1, ...buckets.map((b) => b.count));
    const input = (name: 'min' | 'max') =>
      html`<input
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
          if (
            next.min !== undefined &&
            next.max !== undefined &&
            next.min > next.max
          ) {
            ctx.search[`${id}:error`] = 'Minimum must not exceed maximum';
            ctx.rerender();
            return;
          }
          delete ctx.search[`${id}:error`];
          ctx.set(
            facet,
            next.min === undefined && next.max === undefined ? null : next,
          );
        }}
      />`;
    return html`<div part="facet-body">
      ${
        buckets.length
          ? html`<div part="facet-histogram" aria-hidden="true">
              ${buckets.map(
                (b) =>
                  html`<span
                    part="facet-bar"
                    data-dim=${String(b.dim)}
                    data-level=${Math.round((b.count / peak) * 10)}
                  ></span>`,
              )}
            </div>`
          : nothing
      }
      ${input('min')} ${input('max')}
      ${
        invalid || ctx.search[`${id}:error`]
          ? html`<span part="facet-error" role="alert"
              >${ctx.search[`${id}:error`] ?? 'Minimum must not exceed maximum'}</span
            >`
          : nothing
      }
    </div>`;
  }
  const date = (value as WarDataViewDateValue | undefined) ?? {};
  return html`<div part="facet-body">
    <ul part="facet-options">
      ${(facet.presets ?? DEFAULT_PRESETS).map(
        (preset) =>
          html`<li part="facet-option">
            <label
              ><input
                type="radio"
                name=${`preset-${id}`}
                .checked=${date.preset === preset.id}
                @change=${() => ctx.set(facet, { preset: preset.id })}
              />
              ${preset.label}${
                ctx.server?.[id]?.presets
                  ? html` <span part="facet-count"
                      >${ctx.server[id].presets.find((p) => p.presetId === preset.id)?.count ?? 0}</span
                    >`
                  : nothing
              }</label
            >
          </li>`,
      )}
    </ul>
    ${dayInput(facet, 'from', date, ctx)} ${dayInput(facet, 'to', date, ctx)}
    ${
      date.preset
        ? html`<span part="facet-range-note"
            >${(() => {
              const b = dateBounds(date, facet, now);
              return `${b.from ?? ''} – ${b.to ?? ''}`;
            })()}</span
          >`
        : nothing
    }
  </div>`;
}

import { registerDataViewFeatures } from './features.js';
registerDataViewFeatures({ isFacetActive, matchesFacet, renderFacetPanel });
