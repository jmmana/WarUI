import {
  createTemporalAdapter,
  runAdapterConformance,
  type WarDateAdapter,
} from '@warlockcode/warui-core';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const NY = 'America/New_York';
const BERLIN = 'Europe/Berlin';
const spring = Date.UTC(2025, 2, 30, 2, 30);
const fall = Date.UTC(2025, 10, 2, 1, 30);
const now = () => spring;

const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'iso',
  isoFormat: 'utc',
  hourCycle: 'h23',
  format: 'HH:mm',
  now,
  ...extra,
});
const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) =>
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`),
    );
};

/** A small custom adapter that wraps the instant in an object and counts its own calls. */
export function loggingAdapter(
  onCall: (method: string) => void,
): WarDateAdapter<{ ms: number }> {
  return {
    name: 'logging',
    isValid: (v): v is { ms: number } =>
      typeof v === 'object' &&
      v !== null &&
      typeof (v as { ms?: unknown }).ms === 'number',
    toInstant: (v) => {
      onCall('toInstant');
      return v.ms;
    },
    fromInstant: (ms) => {
      onCall('fromInstant');
      return { ms };
    },
  };
}

export const timeDemos5: Record<string, Feature> = {
  'TIME-A01-F13': {
    title: 'Pluggable adapter contract',
    behaviour:
      'Switch between the built-in adapter and a custom one; the call log shows which adapter methods the picker uses. The conformance kit result is listed below.',
    props: time({
      valueType: 'adapter',
      defaultValue: '2025-03-30T10:30:00Z',
    }),
    setup: (h) => {
      const calls: Record<string, number> = {};
      const custom = loggingAdapter((m) => {
        calls[m] = (calls[m] ?? 0) + 1;
      });
      const report = h.note('Adapter', 'native');
      const conformance = runAdapterConformance(custom);
      h.note(
        'Conformance',
        conformance
          .map((c) => `${c.name}: ${c.passed ? 'pass' : 'fail'}`)
          .join('; '),
      );
      const use = (name: 'native' | 'custom') => {
        h.el.adapter = name === 'custom' ? custom : 'native';
        report.textContent = `Adapter: ${name}`;
      };
      h.el.adapter = 'native';
      h.button('Use built-in Date adapter', () => use('native'));
      h.button('Use custom adapter', () => use('custom'));
      h.button('Log adapter calls', () =>
        h.log(`calls ${JSON.stringify(calls)}`),
      );
      watch(h, ['value-change']);
    },
  },
  'TIME-A01-F14': {
    title: 'Temporal adapter (feature-detected)',
    behaviour:
      'When Temporal exists the picker uses it; otherwise the documented error is shown with guidance and the picker keeps the native adapter.',
    props: time({ defaultValue: '2025-03-30T10:30:00Z' }),
    setup: (h) => {
      const has = (globalThis as { Temporal?: unknown }).Temporal !== undefined;
      const badge = h.note('Temporal', has ? 'available' : 'not available');
      const apply = (kind: 'ZonedDateTime' | 'Instant') => {
        try {
          h.el.valueType = 'adapter';
          h.el.adapter = createTemporalAdapter({
            temporalType: kind,
            timeZone: 'UTC',
          });
          h.log(`using Temporal.${kind}`);
        } catch (error) {
          h.el.valueType = 'iso';
          h.el.adapter = 'native';
          badge.textContent = `Temporal: not available. ${(error as Error).message}`;
          h.log('Temporal missing; fell back to the native adapter');
        }
      };
      h.button('Use ZonedDateTime', () => apply('ZonedDateTime'));
      h.button('Use Instant', () => apply('Instant'));
    },
  },
  'TIME-A01-F17': {
    title: 'DST-safe arithmetic in spring-forward gaps',
    behaviour:
      'In Europe/Berlin on 2025-03-30 the clock skips 02:00 to 03:00. Pick 02:30 under each gap policy: forward moves to 03:30, backward to 01:59, reject refuses it.',
    props: time({
      timeZone: BERLIN,
      displayTimeZone: BERLIN,
      gapPolicy: 'forward',
      defaultValue: '2025-03-30T00:30:00Z',
      viewDate: spring,
    }),
    setup: (h) => {
      watch(h, ['dst-resolved', 'invalid-change']);
      for (const policy of ['forward', 'backward', 'reject'] as const)
        h.button(`gapPolicy = ${policy}`, () => {
          h.el.gapPolicy = policy;
        });
      h.button('Type 02:30', () => h.el.pickWallTime(spring));
    },
  },
  'TIME-A01-F18': {
    title: 'DST fall-back ambiguity disambiguation',
    behaviour:
      'In America/New_York on 2025-11-02 01:30 happens twice. earlier emits 05:30Z, later emits 06:30Z, prompt asks which one.',
    props: time({
      timeZone: NY,
      displayTimeZone: NY,
      overlapPolicy: 'earlier',
      defaultValue: undefined,
      viewDate: fall,
    }),
    setup: (h) => {
      watch(h, ['dst-resolved', 'overlap-prompt', 'value-change']);
      for (const policy of ['earlier', 'later', 'prompt'] as const)
        h.button(`overlapPolicy = ${policy}`, () => {
          h.el.overlapPolicy = policy;
        });
      h.button('Type 01:30', () => h.el.pickWallTime(fall));
      h.button('Choose earlier', () => h.el.chooseOverlap('earlier'));
      h.button('Choose later', () => h.el.chooseOverlap('later'));
    },
  },
};
