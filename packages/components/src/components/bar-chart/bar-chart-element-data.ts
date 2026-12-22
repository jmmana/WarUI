// Attribute converter, instance ids and style list of the element.
import { type CSSResultGroup, type CSSResultOrNative } from 'lit';

/** Parses a JSON attribute; anything that is not an object reads as an empty list. */
export const jsonConverter = {
  fromAttribute(value: string | null): unknown {
    try {
      const parsed: unknown = JSON.parse(value ?? '[]');
      return typeof parsed === 'object' && parsed ? parsed : [];
    } catch {
      return [];
    }
  },
};

let nextId = 0;

/** Creates the id prefix of one chart. */
export function createInstanceId(): string {
  return `war-bar-chart-${++nextId}`;
}

/** CSS results of a (nested) style group as one list. */
export function getFlatStyles(group: CSSResultGroup): CSSResultOrNative[] {
  return Array.isArray(group)
    ? group.flatMap((item) => getFlatStyles(item))
    : [group];
}
