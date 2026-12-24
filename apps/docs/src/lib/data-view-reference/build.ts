/**
 * Puts the reference together: the types read from the source, the written
 * descriptions, the published versions and the runtime defaults.
 */
import events from './events.js';
import { extractReference } from './extract.js';
import methodsData from './methods-data.js';
import methodsState from './methods-state.js';
import methodsView from './methods-view.js';
import optionsData from './options-data.js';
import optionsInteraction from './options-interaction.js';
import optionsLayout from './options-layout.js';
import optionsQuery from './options-query.js';
import parts from './parts.js';
import since from './since.js';

export interface ReferenceEntry {
  kind: 'option' | 'method' | 'event' | 'part';
  name: string;
  type: string;
  since: string;
  description: string;
  default?: string;
  deprecated?: string;
  readonly?: boolean;
}

const readTable = (table: string): [string, string][] =>
  table
    .trim()
    .split('\n')
    .map((line) => line.split('|') as [string, string]);

/** Written descriptions by kind and name; a doc comment fills what is missing. */
export const WRITTEN = {
  option: new Map(
    [optionsData, optionsLayout, optionsQuery, optionsInteraction].flatMap(
      readTable,
    ),
  ),
  method: new Map([methodsData, methodsView, methodsState].flatMap(readTable)),
  event: new Map(readTable(events)),
  part: new Map(readTable(parts)),
};

const published = Object.entries(since).map(
  ([version, names]) => [version, new Set(names.split(/\s+/))] as const,
);
const getSince = (name: string): string =>
  published.find(([, names]) => names.has(name))?.[0] ?? 'next';

/** A default as source text; values with behavior inside have none to show. */
function printDefault(value: unknown): string | undefined {
  if (value === undefined) return 'undefined';
  if (value instanceof Set || value instanceof Map)
    return value.size ? undefined : `new ${value.constructor.name}()`;
  let isPlain = true;
  const text = JSON.stringify(value, (_key, part: unknown) => {
    if (typeof part === 'function' || typeof part === 'symbol') isPlain = false;
    if (part instanceof Set || part instanceof Map || part instanceof Node)
      isPlain = false;
    return part;
  });
  return isPlain ? text : undefined;
}

/** The entries, with each option's default read from a new element. */
export function buildReference(
  element: object,
  partNames: readonly string[],
): ReferenceEntry[] {
  const read = element as Record<string, unknown>;
  const typed = extractReference().map((entry): ReferenceEntry => {
    const value =
      entry.kind === 'option' && !entry.readonly
        ? printDefault(read[entry.name])
        : undefined;
    return {
      ...entry,
      since: getSince(entry.name),
      description: WRITTEN[entry.kind].get(entry.name) ?? entry.description,
      ...(value !== undefined && { default: value }),
    };
  });
  const styled = partNames.map((name): ReferenceEntry => ({
    kind: 'part',
    name,
    type: `::part(${name})`,
    since: getSince(`part:${name}`),
    description: WRITTEN.part.get(name) ?? '',
  }));
  return [...typed, ...styled];
}
