import { expect, test } from 'vitest';
import { converters } from './converters.js';
import * as readable from './manifest.js';
import * as compact from './manifest.generated.js';

/** Plain lists and objects of empty defaults mean the same, so both become name -> default. */
const defaults = (props: Readonly<Record<string, unknown>> | readonly string[]) =>
  Array.isArray(props)
    ? Object.fromEntries(props.map((name: string) => [name, undefined]))
    : { ...props };

test('the compact features decode to the readable table', async () => {
  const names = Object.keys(readable.features);
  expect(Object.keys(compact.features)).toEqual(names);
  for (const name of names) {
    const a = readable.features[name as keyof typeof readable.features] as Record<string, unknown>;
    const b = compact.features[name] as unknown as Record<string, unknown>;
    expect(defaults(b.props as string[]), name).toEqual(defaults(a.props as string[]));
    expect(b.events, name).toEqual(a.events);
    expect(b.context, name).toEqual(a.context);
    expect(b.development, name).toEqual(a.development);
    // Both load the feature file named after the feature.
    const file = /features\/([\w-]+)\.(?:js|ts)/.exec(String(a.load))![1];
    expect(file, name).toBe(name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()));
    await expect((b.load as () => Promise<object>)(), name).resolves.toEqual(
      await (a.load as () => Promise<object>)(),
    );
  }
});

test('the compact properties decode to the readable ones', () => {
  const names = Object.keys(readable.properties);
  expect(Object.keys(compact.properties)).toEqual(names);
  for (const name of names) {
    const a = (readable.properties as Record<string, Record<string, unknown>>)[name]!;
    const b = (compact.properties as Record<string, Record<string, unknown>>)[name]!;
    expect(b.type, name).toBe(a.type);
    expect(b.reflect ?? false, name).toBe(a.reflect ?? false);
    expect(b.state ?? false, name).toBe(a.state ?? false);
    expect(b.converter, name).toBe(a.converter);
    if (!a.state) {
      // Lit lowercases the name when no attribute is given.
      expect(b.attribute, name).toBe(a.attribute ?? name.toLowerCase());
    }
  }
  expect(Object.values(converters).length).toBeGreaterThan(0);
});
