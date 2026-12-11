import * as fs from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  declaredEvents,
  frameworkEventName,
  type FrameworkName,
} from './framework-events.js';

const read = (path: string): string =>
  (fs as unknown as { readFileSync(p: URL, e: string): string }).readFileSync(
    new URL(path, import.meta.url),
    'utf8',
  );
const events = declaredEvents(read('./event-map.ts'));
const wrappers: Record<Exclude<FrameworkName, 'html'>, string> = {
  react: read('../../../../react/src/generated/WarDateTimePicker.tsx'),
  vue: read('../../../../vue/src/generated/WarDateTimePicker.ts'),
  angular: read('../../../../angular/src/generated/WarDateTimePicker.ts'),
};

describe('framework adapter event parity', () => {
  test('the event map declares events', () => {
    expect(events.length).toBeGreaterThan(10);
    expect(events).toContain('war-value-change');
  });
  test('names follow each framework convention', () => {
    expect(frameworkEventName('war-value-change', 'react')).toBe(
      'onValueChange',
    );
    expect(frameworkEventName('war-value-change', 'vue')).toBe(
      'on:war-value-change',
    );
    expect(frameworkEventName('war-value-change', 'angular')).toBe(
      'valueChange',
    );
  });
  for (const [framework, source] of Object.entries(wrappers))
    test(`${framework} wrapper exposes every picker event`, () => {
      const missing = events.filter(
        (e) =>
          !source.includes(frameworkEventName(e, framework as FrameworkName)),
      );
      expect(missing).toEqual([]);
    });
});
