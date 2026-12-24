/** Gives a grid the descriptors of an export. */
import { createDiagnostic } from './descriptor-diagnostics.js';
import { getSchemaDescriptors } from './schema-descriptors.js';
import { validateDescriptors } from './validate-descriptors.js';
import type { WarPropertyDescriptorFile } from './export-descriptors.js';
import type {
  WarPropertyDescriptorDiagnostic,
  WarPropertyDescriptorEntry,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Marked dates become dates again. */
function parseValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(parseValue);
  if (typeof value !== 'object' || value === null) return value;
  const { $date } = value as { $date?: unknown };
  if (typeof $date === 'string') return new Date($date);
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [key, parseValue(one)]),
  );
}

const isEntry = (one: unknown): one is WarPropertyDescriptorEntry =>
  typeof (one as { key?: unknown } | null)?.key === 'string';

interface Parsed {
  readonly entries?: readonly WarPropertyDescriptorEntry[];
  /** The entries go to the grid as a map. */
  readonly isMap?: boolean;
  readonly diagnostics: readonly WarPropertyDescriptorDiagnostic[];
}

/** The entries of a WarUI file or of a JSON Schema; none for anything else. */
function parseInput(input: unknown): Parsed {
  const data: unknown = typeof input === 'string' ? JSON.parse(input) : input;
  const file = data as Partial<WarPropertyDescriptorFile> | null;
  if (file?.version === 1 && Array.isArray(file.descriptors)) {
    const list = file.descriptors as unknown[];
    if (!list.every(isEntry)) return { diagnostics: [] };
    const entries = list.map(
      (one) => parseValue(one) as WarPropertyDescriptorEntry,
    );
    const isMap = file.list === false;
    return { entries, isMap, diagnostics: validateDescriptors(entries) };
  }
  if (!(data && typeof data === 'object' && 'properties' in data))
    return { diagnostics: [] };
  const read = getSchemaDescriptors(data);
  const entries = Object.entries(read.descriptors).map(([key, one]) => ({
    ...one,
    key,
  }));
  return {
    entries: read.valid ? entries : undefined,
    diagnostics: read.diagnostics,
  };
}

/**
 * Checks an export and gives it to the grid. What cannot be read changes
 * nothing and is returned as a diagnostic.
 */
export function applyImport(
  host: WarPropertyGrid,
  input: unknown,
): readonly WarPropertyDescriptorDiagnostic[] {
  let read: Parsed = { diagnostics: [] };
  try {
    read = parseInput(input);
  } catch {
    // Not JSON: told below.
  }
  if (!read.entries)
    return [createDiagnostic('WPG-D009', { path: '', source: 'import' })];
  host.descriptors = read.isMap
    ? Object.fromEntries(read.entries.map(({ key, ...rest }) => [key, rest]))
    : read.entries;
  return read.diagnostics;
}

/** The public name of `applyImport`. */
export { applyImport as importDescriptors };
