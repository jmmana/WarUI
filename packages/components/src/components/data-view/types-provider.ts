import type { WarDataViewItem, WarDataViewServerFacet, WarDataViewProviderRequest, WarDataViewProviderContext, WarDataViewKey, WarDataViewQuery, WarDataViewError } from './types-source.js';

export interface WarDataViewServerSource {
  query: (
    query: Readonly<Record<string, unknown>>,
    context: { signal: AbortSignal },
  ) => Promise<WarDataViewProviderResponse>;
}

export interface WarDataViewProviderResponse {
  items: WarDataViewItem[];
  total?: number | null;
  facets?: Record<string, WarDataViewServerFacet>;
}

export interface WarDataViewDataProvider {
  load: (
    request: WarDataViewProviderRequest,
    context: WarDataViewProviderContext,
  ) => Promise<WarDataViewProviderResponse | WarDataViewItem[]>;
  insert?: (item: WarDataViewItem) => Promise<WarDataViewItem>;
  update?: (item: WarDataViewItem) => Promise<WarDataViewItem>;
  remove?: (key: WarDataViewKey) => Promise<void>;
}

export interface WarDataViewRemoteOperations {
  sort?: boolean;
  filter?: boolean;
  paging?: boolean;
  grouping?: boolean;
}

export type WarDataViewQueryChangeHandler = (query: WarDataViewQuery) => void;

export interface WarDataViewRestRequest {
  url: string;
  headers: Record<string, string>;
  signal: AbortSignal;
}

export interface WarDataViewRestOptions {
  url: string;
  /** 'page' sends page and size; 'offset' sends offset and limit. */
  paging?: 'page' | 'offset';
  /** First page number sent in 'page' mode; defaults to 1. */
  pageBase?: number;
  paramMap?: Partial<
    Record<'page' | 'size' | 'offset' | 'limit' | 'sort' | 'filter', string>
  >;
  serializeQuery?: (params: Readonly<Record<string, string>>) => string;
  itemsPath?: string;
  totalPath?: string;
  totalHeader?: string;
  headers?: Record<string, string>;
  beforeRequest?: (
    request: WarDataViewRestRequest,
  ) => WarDataViewRestRequest | void | Promise<WarDataViewRestRequest | void>;
  afterResponse?: (response: Response) => void | Promise<void>;
  fetch?: (
    url: string,
    init: { headers: Record<string, string>; signal: AbortSignal },
  ) => Promise<Response>;
}

export interface WarDataViewGraphQLError {
  message: string;
  path?: (string | number)[];
}

export interface WarDataViewGraphQLOptions {
  endpoint: string;
  document: string;
  paginationStyle?: 'offset' | 'cursor';
  headers?: Record<string, string>;
  mapVariables?: (
    variables: Record<string, unknown>,
    query: WarDataViewQuery,
  ) => Record<string, unknown>;
  selectItems?: (data: unknown) => unknown;
  selectTotal?: (data: unknown) => number | undefined;
  selectCursor?: (data: unknown) => string | null | undefined;
  /** Called with the errors of a response that still carries data. */
  onWarning?: (errors: WarDataViewGraphQLError[]) => void;
  onVariables?: (variables: Record<string, unknown>) => void;
  fetch?: (
    url: string,
    init: {
      method: string;
      headers: Record<string, string>;
      body: string;
      signal: AbortSignal;
    },
  ) => Promise<Response>;
}

export interface WarDataViewPageChange {
  pageIndex: number;
  pageSize: number;
}

export type WarDataViewPageChangeHandler = (
  change: WarDataViewPageChange,
) => void;

export interface WarDataViewSortDescriptor {
  field: string;
  direction: 'asc' | 'desc';
}

export interface WarDataViewFilterCondition {
  field: string;
  operator: string;
  value: unknown;
  /** Inverts the result. */
  negate?: boolean;
}

export interface WarDataViewFilterGroup {
  logic: 'and' | 'or';
  filters: WarDataViewFilterExpression[];
  /** Inverts the result. */
  negate?: boolean;
}

export type WarDataViewFilterExpression =
  WarDataViewFilterCondition | WarDataViewFilterGroup;

export interface WarDataViewGroupDescriptor {
  field: string;
}

export interface WarDataViewGroup {
  groupKey: string | number;
  count?: number;
  aggregates?: Record<string, number | string>;
}

export interface WarDataViewGroupState {
  state: 'loading' | 'loaded' | 'error';
  items: WarDataViewItem[];
  error?: WarDataViewError;
}

export type WarDataViewGroupExpandHandler = (key: string) => void;

export interface WarDataViewMutation {
  kind: 'add' | 'update' | 'remove';
  keys: WarDataViewKey[];
  error?: WarDataViewError;
  /** Payload of a pending mutation (for retry). */
  items?: WarDataViewItem[];
  /** Temporary keys replaced by server-assigned keys. */
  replaced?: [WarDataViewKey, WarDataViewKey][];
}

export type WarDataViewMutationHandler = (
  mutation: WarDataViewMutation,
) => void;

export type WarDataViewFilterSerializer = (
  expression: WarDataViewFilterExpression,
) => string | object;

export type WarDataViewLayout =
  | 'list'
  | 'grid'
  | 'compact'
  | 'dense'
  | 'table'
  | 'strip'
  | 'masonry'
  | (string & Record<never, never>);

export type WarDataViewItemClickHandler = (
  item: WarDataViewItem,
  key: WarDataViewKey,
) => void;

export interface WarDataViewExportContext {
  column: WarDataViewRowColumn;
  format: string;
  values: 'formatted' | 'raw';
}

export interface WarDataViewRowColumn {
  field: string;
  /** Header text used in exports. */
  exportHeader?: string;
  /** Value used in exports; wins over the field. */
  exportValue?: (
    row: Record<string, unknown>,
    context: WarDataViewExportContext,
  ) => unknown;
  /** false leaves the column out of exports. */
  exportable?: boolean;
  /** Export formats this column appears in. */
  exportFormats?: string[];
  /** Excel number format code for xlsx exports. */
  excelFormat?: string;
  header?: string;
  width?: string;
  /** Always drawn and kept at the start edge when columns are virtualized. */
  pinned?: boolean;
  /**
   * Keeps the column off the screen and out of a `columns: 'visible'` export.
   * Presentation only, not access control: the data is still in the page.
   */
  hidden?: boolean;
  align?: 'start' | 'center' | 'end';
  priority?: number;
  hideBelow?: number;
  /** Text direction of this field: ltr, rtl or auto (default). */
  dir?: 'ltr' | 'rtl' | 'auto';
  /** Locale-aware display: number, currency, date, relative or duration. */
  format?: 'number' | 'currency' | 'date' | 'relative' | 'duration';
  numberFormatOptions?: Intl.NumberFormatOptions;
  currency?: string;
  currencyField?: string;
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
  currencySign?: 'standard' | 'accounting';
  dateTimeFormatOptions?: Intl.DateTimeFormatOptions;
  /** 'date' = calendar date (no zone conversion); 'datetime' = instant. */
  valueType?: 'date' | 'datetime';
  relativeOptions?: {
    numeric?: 'always' | 'auto';
    style?: 'long' | 'short' | 'narrow';
    thresholds?: Record<string, number>;
  };
}
