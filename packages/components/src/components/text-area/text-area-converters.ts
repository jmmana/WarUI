import { parseLocalizedNumber } from './text-area-i18n-helpers.js';
import { DEFAULT_ROWS } from './text-area-helpers.js';

/** Boolean attribute that is on unless written as false. */
export const booleanDefaultTrue = {
  fromAttribute(value: string | null): boolean {
    if (value === null) return true;
    const norm = value.trim().toLowerCase();
    return norm !== 'false' && norm !== '0' && norm !== 'no';
  },
  /** Writes the attribute only when the value is false. */
  toAttribute(value: boolean): string | null {
    return value ? null : 'false';
  },
};

export const localizedNumberConverter = {
  fromAttribute(value: string | null): number | undefined {
    return parseLocalizedNumber(value);
  },
  toAttribute(value: number | undefined): string | null {
    return value === undefined ? null : String(value);
  },
};

export const localizedRowsConverter = {
  fromAttribute(value: string | null): number {
    return parseLocalizedNumber(value) ?? DEFAULT_ROWS;
  },
  toAttribute(value: number): string {
    return String(value);
  },
};

/** Converts a JSON array or comma-separated attribute value into a string list. */
export const stringListConverter = {
  fromAttribute(value: string | null): readonly string[] {
    if (!value) return [];
    const trimmed = value.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch {
        // Fall back to comma-separated parsing.
      }
    }
    return trimmed
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
  },
};
