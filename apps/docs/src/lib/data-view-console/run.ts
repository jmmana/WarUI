/** Calls one method with the arguments of the form. */
import { getField, readArgs, type Field, type Param } from './args.js';
import reference from '../data-view-reference/reference.json';

export interface Method {
  name: string;
  type: string;
  description: string;
  returns: string;
  params: Param[];
}

export const METHODS = (
  reference as unknown as (Method & { kind: string })[]
).filter((entry) => entry.kind === 'method');
export const EVENTS = reference
  .filter((entry) => entry.kind === 'event')
  .map((entry) => entry.name);

/** Calls made before the element is connected that wait for it. */
export const QUEUED = ['revealItem', 'whenSettled'];
/** Calls that need the drawn list: before that they throw or reject. */
export const NEEDS_ELEMENT = [
  'measureItem',
  'packMasonry',
  'scrollToIndex',
  'stripPage',
];

export const getFields = (method: Method): Field[] =>
  method.params.map(getField);

export type Outcome =
  { refused: string } | { value: unknown } | { threw: string };

export function callMethod(
  element: object,
  method: Method,
  raws: readonly string[] = [],
): Outcome {
  const read = readArgs(getFields(method), raws);
  if ('error' in read) return { refused: read.error };
  try {
    const call = (element as Record<string, (...args: unknown[]) => unknown>)[
      method.name
    ]!;
    return { value: call.apply(element, read.args) };
  } catch (error) {
    return { threw: String(error) };
  }
}

/** A return value as text. */
export function printValue(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (typeof value === 'function') return 'a function';
  if (typeof Node !== 'undefined' && value instanceof Node)
    return `<${value.nodeName.toLowerCase()}>`;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}
