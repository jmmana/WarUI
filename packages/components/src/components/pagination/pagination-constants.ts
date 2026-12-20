import type { WarPaginationMessages } from './pagination-types.js';

export const catalogues = new Map<string, WarPaginationMessages>();

export const loaders = new Map<string, () => Promise<WarPaginationMessages>>();

export const list = {
  fromAttribute: (value: string | null) =>
    value ? value.split(',').map(Number) : [],
};

/** Boolean that defaults to true and is turned off with `="false"`. */
export const onByDefault = {
  fromAttribute: (value: string | null) => value !== 'false',
};

export const GLYPHS = { first: '«', previous: '‹', next: '›', last: '»' } as const;

export const SHORT = {
  first: 'paginationFirstShort',
  previous: 'paginationPreviousShort',
  next: 'paginationNextShort',
  last: 'paginationLastShort',
} as const;

export const NAMES = {
  first: 'paginationFirst',
  previous: 'paginationPrevious',
  next: 'paginationNext',
  last: 'paginationLast',
} as const;
