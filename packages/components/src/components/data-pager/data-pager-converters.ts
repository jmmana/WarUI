import { DEFAULT_PAGE_SIZES, parseSizes } from './paging.js';

/** @exception default-path */
export const bool = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};
export const sizesConverter = {
  fromAttribute: (value: string | null) =>
    value === null ? DEFAULT_PAGE_SIZES : parseSizes(value),
  toAttribute: (value: unknown) =>
    Array.isArray(value)
      ? (value as number[]).map((size) => (size === 0 ? 'all' : size)).join(',')
      : null,
};
