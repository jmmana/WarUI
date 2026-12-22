import { parseLineWidths, parseResponsiveLines } from './skeleton-loading.js';

/** Converter of a boolean attribute where only the text `false` is false. @exception default-path */
export const BOOLEAN_TEXT = {
  fromAttribute: (value: string | null): boolean =>
    value !== null && value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? '' : null),
};

/** Converter of the `line-widths` attribute. */
export const LINE_WIDTHS_CONVERTER = {
  fromAttribute: (value: string | null): string[] => parseLineWidths(value),
  toAttribute: (value: string[]): string | null =>
    Array.isArray(value) && value.length ? value.join(',') : null,
};

/** Converter of the `responsive-lines` attribute. */
export const RESPONSIVE_LINES_CONVERTER = {
  fromAttribute: (value: string | null) => parseResponsiveLines(value),
};

/** Converter of a boolean attribute that is true unless the text is `false`. @exception default-path */
export const TRUE_BY_DEFAULT = {
  fromAttribute: (value: string | null): boolean =>
    value === null || value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string => String(value),
};
