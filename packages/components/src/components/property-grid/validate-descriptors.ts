/** Finds authoring mistakes in descriptors, without a grid. */
import {
  createDiagnostic,
  getUniqueDiagnostics,
} from './descriptor-diagnostics.js';
import { getDefault, getEffective } from './constraints.js';
import { getValueMessage } from './property-validation.js';
import { BUILT_IN } from './built-in-editors.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorDiagnostic,
  WarPropertyDescriptorEntry,
  WarPropertyDescriptors,
} from './property-grid-types.js';

export interface WarPropertyValidateOptions {
  /** The names of the custom editors and types. */
  readonly editors?: readonly string[];
  readonly locale?: string;
  /** Named in every diagnostic. */
  readonly source?: string;
}

const TYPES =
  'string text number boolean date color select enum object array map set opaque multiline';

const LIMITS = [
  ['min', 'max'],
  ['minLength', 'maxLength'],
  ['minItems', 'maxItems'],
] as const;

/** The codes one descriptor earns, each with what it is about. */
function getMistakes(
  given: WarPropertyDescriptor,
  editors: readonly string[],
): [string, string][] {
  const descriptor = getEffective(given);
  const found: [string, string][] = [];
  const { editor, type, pattern } = descriptor;
  const known = (name: string) => editors.includes(name);
  if (typeof editor === 'string' && !(editor in BUILT_IN) && !known(editor))
    found.push(['WPG-D001', editor]);
  if (type && !TYPES.split(' ').includes(type) && !known(type))
    found.push(['WPG-D011', type]);
  // The effective descriptor drops `min` and `max` that contradict.
  const rules = { ...given, ...given.constraints } as Record<string, unknown>;
  for (const [low, high] of LIMITS)
    if (Number(rules[low]) > Number(rules[high]))
      found.push(['WPG-D002', `${low} > ${high}`]);
  if (pattern !== undefined)
    try {
      new RegExp(pattern, 'u');
    } catch {
      found.push(['WPG-D005', pattern]);
    }
  if (descriptor.defaultValue !== undefined) {
    const broken = getValueMessage(
      getDefault(descriptor),
      { ...descriptor, validate: undefined },
      {},
      (key) => key,
    );
    if (broken) found.push(['WPG-D003', String(getDefault(descriptor))]);
  }
  return found;
}

/** The descriptors of a map or a list, with a key given twice reported. */
function getEntries(
  given: WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[],
  twice: (key: string) => void,
): [string, WarPropertyDescriptor][] {
  if (!Array.isArray(given))
    return Object.entries(given as WarPropertyDescriptors);
  const seen = new Set<string>();
  return (given as readonly WarPropertyDescriptorEntry[]).map((entry) => {
    if (seen.has(entry.key)) twice(entry.key);
    seen.add(entry.key);
    return [entry.key, entry];
  });
}

/** Every mistake of the descriptors and of the ones nested in them. */
export function getDescriptorMistakes(
  given: WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[],
  options: WarPropertyValidateOptions = {},
): WarPropertyDescriptorDiagnostic[] {
  const { editors = [], locale, source = 'explicit' } = options;
  const found: WarPropertyDescriptorDiagnostic[] = [];
  const report = (code: string, path: string, detail: string) =>
    found.push(createDiagnostic(code, { path, detail, source, locale }));
  const visit = (
    entries: [string, WarPropertyDescriptor][],
    prefix: string,
    depth: number,
  ) => {
    for (const [key, descriptor] of entries) {
      const path = `${prefix}${key}`;
      for (const [code, detail] of getMistakes(descriptor, editors))
        report(code, path, detail);
      if (depth > 16) continue;
      const nested = descriptor.children ?? descriptor.properties;
      const items = descriptor.itemDescriptor ?? descriptor.items;
      if (nested) visit(read(nested, `${path}.`), `${path}.`, depth + 1);
      if (items) visit([['[]', items]], `${path}.`, depth + 1);
    }
  };
  const read = (
    map: WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[],
    prefix: string,
  ) => getEntries(map, (key) => report('WPG-D004', prefix + key, key));
  visit(read(given, ''), '', 0);
  return getUniqueDiagnostics(found);
}

/** The public name of `getDescriptorMistakes`. */
export { getDescriptorMistakes as validateDescriptors };
