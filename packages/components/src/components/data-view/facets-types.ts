import type { WeekDay } from './i18ncalendar.js';
import { facetId } from './features.js';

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
