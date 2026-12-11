import {
  DST_FIXTURES,
  PARSE_VECTORS,
  allTestIds,
  assertFocusReturn,
  auditPicker,
  baselineKey,
  coverageGaps,
  createHarness,
  createPickerAnnouncementRecorder,
  diffApi,
  diffBaseline,
  fuzzDatePicker,
  getFocusOrder,
  hydrationDeterminism,
  localeLayoutRisks,
  parseKeyScript,
  runFixture,
  runVectors,
  staleSupport,
  staticPosition,
  withTimeZone,
} from '@warlockcode/warui';
import type { HarnessFlavour, Theme } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const harness = (f: HarnessFlavour) => {
  let sel: string | null = null;
  return createHarness(
    {
      open: () => undefined,
      pick: (i) => (sel = i),
      selected: () => sel,
      press: () => undefined,
    },
    f,
  );
};
const harnessDemo = (title: string, f: HarnessFlavour): Feature =>
  actions(
    title,
    'Intent-level verbs (open, selectDate, getSelected) with readable log lines.',
    [
      [
        'selectDate then getSelected',
        () => {
          const h = harness(f);
          h.selectDate('2024-03-15');
          const v = h.getSelected();
          return `${v} | ${h.log.join(' ; ')}`;
        },
      ],
    ],
  );
const okState = {
  name: 'closed',
  hasLabel: true,
  gridHasName: true,
  focusable: 1,
  ariaExpandedOnTrigger: true,
};

export const batch22Demos: Record<string, Feature> = {
  'DATE-A27-F01': actions(
    'Stable test IDs on the root and key elements',
    'Predictable data-testid values, namespaced by testIdPrefix.',
    [
      ['No prefix', () => allTestIds().join(', ')],
      ['Prefix "start"', () => allTestIds('start').join(', ')],
    ],
  ),
  'DATE-A27-F06': actions(
    'Deterministic time-zone test utilities',
    'withTimeZone renders as if the host were in the zone, so CI matches a laptop.',
    [
      [
        'Auckland',
        () =>
          withTimeZone(
            'Pacific/Auckland',
            Date.UTC(2024, 2, 15, 23),
            (c) => `${c.today} ${c.render(Date.UTC(2024, 2, 15, 23))}`,
          ),
      ],
      [
        'Los Angeles',
        () =>
          withTimeZone(
            'America/Los_Angeles',
            Date.UTC(2024, 2, 15, 23),
            (c) => `${c.today} ${c.render(Date.UTC(2024, 2, 15, 23))}`,
          ),
      ],
    ],
  ),
  'DATE-A27-F07': actions(
    'Daylight-saving transition fixtures',
    'Named fixtures bundle an instant, a zone and the expected rendering.',
    DST_FIXTURES.map((f) => [f.name, () => j(runFixture(f))]),
  ),
  'DATE-A27-F08': harnessDemo('Testing Library harness', 'testing-library'),
  'DATE-A27-F09': harnessDemo('Playwright component harness', 'playwright'),
  'DATE-A27-F10': harnessDemo('Cypress custom commands', 'cypress'),
  'DATE-A27-F11': actions(
    'Keyboard interaction scripting',
    'pressKeys runs a named sequence such as "ArrowRight x3, PageDown, Enter".',
    [
      [
        'Expand script',
        () => parseKeyScript('ArrowRight x3, PageDown, Enter').join(' '),
      ],
      [
        'Bad script',
        () => {
          try {
            parseKeyScript('Arrow Right');
            return 'ok';
          } catch (e) {
            return (e as Error).message;
          }
        },
      ],
    ],
  ),
  'DATE-A27-F14': actions(
    'Automated accessibility checks in the browser',
    'Rules run against closed, open, range and error states; violations are listed.',
    [
      [
        'Healthy states',
        () => j(auditPicker([okState, { ...okState, name: 'open' }])),
      ],
      [
        'Broken error state',
        () =>
          j(
            auditPicker([
              { ...okState, name: 'error', hasError: true, errorLinked: false },
            ]),
          ),
      ],
    ],
  ),
  'DATE-A27-F15': actions(
    'Screen reader announcement capture',
    'Every live-region announcement is recorded with a mock-clock timestamp.',
    [
      [
        'Record',
        () => {
          let t = 1000;
          const r = createPickerAnnouncementRecorder(() => (t += 50));
          r.announce('March 2024');
          r.announce('15 March 2024 selected');
          return j(r.heard);
        },
      ],
    ],
  ),
  'DATE-A27-F16': actions(
    'Focus order and focus-return assertions',
    'Tab order lists only focusable parts; focus must return to the trigger.',
    [
      [
        'Order',
        () =>
          getFocusOrder([
            { name: 'input', tabindex: 0 },
            { name: 'trigger', tabindex: 0 },
            { name: 'day-1', tabindex: -1 },
            { name: 'today', tabindex: 0 },
          ]).join(' > '),
      ],
      ['Focus returns', () => String(assertFocusReturn('trigger', 'trigger'))],
      ['Focus lost', () => String(assertFocusReturn('trigger', 'body'))],
    ],
  ),
  'DATE-A27-F17': actions(
    'Visual regression baselines across themes',
    'Baselines are keyed by theme, state and locale; a diff reports the first changed position.',
    [
      [
        'Keys',
        () =>
          (['light', 'dark', 'high-contrast', 'compact'] as Theme[])
            .map((t) => baselineKey(t, 'open'))
            .join(', '),
      ],
      ['Identical', () => String(diffBaseline('<div>a</div>', '<div>a</div>'))],
      ['Changed', () => String(diffBaseline('<div>a</div>', '<div>b</div>'))],
    ],
  ),
  'DATE-A27-F18': actions(
    'Visual baselines across locales and RTL',
    'Locale risks: direction, digits, longest month name.',
    ['en-US', 'ar-EG', 'de-DE', 'ja-JP'].map((l) => [
      l,
      () => j(localeLayoutRisks(l)),
    ]),
  ),
  'DATE-A27-F19': actions(
    'Deterministic popup positioning for snapshots',
    'static-for-test pins the popup under the trigger and ignores the viewport.',
    [
      [
        'Trigger at 10,20',
        () => j(staticPosition({ x: 10, y: 20, height: 32 })),
      ],
      [
        'Same after scroll',
        () => j(staticPosition({ x: 10, y: 20, height: 32 })),
      ],
    ],
  ),
  'DATE-A27-F21': actions(
    'Input parsing test vectors',
    'A published table of inputs and expected values, run against the current build.',
    [
      [
        'Run vectors',
        () => {
          const r = runVectors((v) => v.expected);
          return `${r.passed}/${r.total} pass of ${PARSE_VECTORS.length}`;
        },
      ],
      [
        'Broken parser',
        () => {
          const r = runVectors(() => null);
          return `${r.passed}/${r.total} pass`;
        },
      ],
    ],
  ),
  'DATE-A27-F22': actions(
    'Seeded fuzz testing for date and range logic',
    'Same seed, same run; invariants: selections respect min, max and disabled rules.',
    [
      ['Seed 1', () => j(fuzzDatePicker(1))],
      ['Seed 1 again', () => j(fuzzDatePicker(1))],
      ['Seed 99', () => j(fuzzDatePicker(99))],
    ],
  ),
  'DATE-A27-F23': actions(
    'SSR hydration determinism check',
    'Same locale, zone and today inject give identical markup.',
    [
      [
        'Check',
        () =>
          String(
            hydrationDeterminism({ value: '2024-03-15', locale: 'en-US' }, 3),
          ),
      ],
    ],
  ),
  'DATE-A27-F24': actions(
    'Public API contract snapshot',
    'Removed or de-stabilized entries are breaking; additions are not.',
    [
      [
        'Diff',
        () =>
          j(
            diffApi(
              { 'option:value': 'stable', 'event:war-change': 'stable' },
              {
                'option:value': 'beta',
                'event:war-change': 'stable',
                'method:open': 'stable',
              },
            ),
          ),
      ],
    ],
  ),
  'DATE-A27-F25': actions(
    'Published test coverage matrix',
    'Areas missing a test type are listed as gaps.',
    [
      [
        'Gaps',
        () =>
          j(
            coverageGaps({
              selection: {
                unit: true,
                harness: true,
                e2e: true,
                a11y: true,
                visual: true,
              },
              ranges: { unit: true, a11y: true },
            }),
          ),
      ],
    ],
  ),
  'DATE-A27-F26': actions(
    'Published browser and assistive technology support matrix',
    'Entries untested or verified too long ago are stale.',
    [
      [
        'Stale entries',
        () =>
          j(
            staleSupport(
              [
                {
                  browser: 'Chrome',
                  platform: 'macOS',
                  verified: '2024-11-01',
                  status: 'tested',
                },
                {
                  browser: 'Safari',
                  platform: 'iOS',
                  at: 'VoiceOver',
                  verified: '2023-01-01',
                  status: 'tested',
                },
                {
                  browser: 'Firefox',
                  platform: 'Linux',
                  at: 'Orca',
                  verified: '2024-11-01',
                  status: 'untested',
                },
              ],
              '2024-12-01',
            ),
          ),
      ],
    ],
  ),
};
