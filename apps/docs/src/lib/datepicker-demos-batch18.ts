import {
  AdapterProvider,
  adapterScenarios,
  benchmarkAdapter,
  checkTreeShakable,
  compareAdapters,
  convertDateValue,
  createDateAdapter,
  isDayDisabled,
  loadAdapter,
  neutralToNative,
  runAdapterConformance,
  traceAdapter,
  validateSpan,
} from '@warlockcode/warui';
import type { AdapterId } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const A = (id: AdapterId, o = {}) => createDateAdapter(id, o);
const ALL: AdapterId[] = ['native', 'temporal', 'date-fns', 'dayjs', 'luxon'];

const flavour = (
  id: AdapterId,
  title: string,
  extra: [string, () => string][],
): Feature =>
  actions(
    title,
    `The ${id} adapter works on ISO days at the boundary and reports its own value kind and capabilities.`,
    [
      [
        'Value kind and capabilities',
        () => j({ kind: A(id).valueKind, caps: A(id).capabilities }),
      ],
      [
        'Conformance',
        () =>
          `${runAdapterConformance(A(id)).pass} of ${adapterScenarios.length} pass`,
      ],
      ...extra,
    ],
  );

export const batch18Demos: Record<string, Feature> = {
  'DATE-A23-F02': actions(
    'Selecting an adapter via WarDateAdapterProvider',
    'A provider supplies the adapter to every picker below it; a per-instance adapter overrides it.',
    [
      ['Provider adapter', () => new AdapterProvider(A('luxon')).resolve().id],
      [
        'Instance override',
        () => new AdapterProvider(A('luxon')).resolve(A('dayjs')).id,
      ],
    ],
  ),
  'DATE-A23-F03': flavour(
    'temporal',
    'Temporal adapter with PlainDate values',
    [['Add days', () => A('temporal').addDays('2024-02-28', 2)]],
  ),
  'DATE-A23-F04': flavour('date-fns', 'date-fns adapter', [
    [
      'Locale month names (es)',
      () =>
        A('date-fns', { locale: 'es' }).getMonthNames().slice(0, 3).join(', '),
    ],
  ]),
  'DATE-A23-F05': flavour('dayjs', 'Day.js adapter with plugin requirements', [
    [
      'Missing plugin',
      () => {
        try {
          createDateAdapter('dayjs', {}, ['weekOfYear']);
          return 'ok';
        } catch (e) {
          return (e as Error).message;
        }
      },
    ],
  ]),
  'DATE-A23-F06': flavour('luxon', 'Luxon adapter with zone-aware DateTime', [
    [
      'Skipped day in Apia',
      () => j(A('luxon', { zone: 'Pacific/Apia' }).startOfDay('2011-12-30')),
    ],
  ]),
  'DATE-A23-F08': actions(
    'Unified format tokens across adapters',
    'One neutral inputFormat displays the same text on every adapter and maps to each library syntax.',
    [
      [
        'Display on all',
        () => j(ALL.map((id) => A(id).format('2024-03-15', 'DD/MM/YYYY'))),
      ],
      [
        'Native syntax',
        () => j(ALL.map((id) => neutralToNative('DD/MM/YYYY', A(id)))),
      ],
    ],
  ),
  'DATE-A23-F09': actions(
    'Adapter-driven text input parsing',
    'Strict parsing: impossible dates return null on every adapter.',
    [
      [
        'Valid',
        () => j(ALL.map((id) => A(id).parse('15/03/2024', 'DD/MM/YYYY'))),
      ],
      [
        'Feb 30',
        () => j(ALL.map((id) => A(id).parse('30/02/2024', 'DD/MM/YYYY'))),
      ],
    ],
  ),
  'DATE-A23-F10': actions(
    'Locale passthrough and localized labels',
    'setLocale updates month and weekday names.',
    [
      [
        'Spanish',
        () =>
          `${A('native').setLocale('es').getMonthNames()[2]}, ${A('native').setLocale('es').getWeekdayNames()[1]}`,
      ],
      ['French', () => A('native').setLocale('fr').getMonthNames()[7]!],
    ],
  ),
  'DATE-A23-F11': actions(
    'Week start and week numbering from adapter',
    'Week start follows locale and can be overridden; week numbers are ISO.',
    [
      [
        'en-US start',
        () => String(A('native', { locale: 'en-US' }).getWeekStart()),
      ],
      [
        'Override Monday',
        () => String(A('native', { weekStartsOn: 1 }).getWeekStart()),
      ],
      ['ISO week 2024-12-30', () => String(A('native').getWeek('2024-12-30'))],
    ],
  ),
  'DATE-A23-F12': actions(
    'Adapter capability flags',
    'Each adapter declares timeZones, calendars and sub-millisecond support so the picker can enable or hide features.',
    [
      [
        'All flags',
        () => j(Object.fromEntries(ALL.map((id) => [id, A(id).capabilities]))),
      ],
    ],
  ),
  'DATE-A23-F13': actions(
    'Calendar grid generation via adapter arithmetic',
    'Month boundaries come only from startOfMonth, endOfMonth, addDays and getDaysInMonth.',
    [
      [
        'February 2024',
        () => {
          const a = A('native');
          return j([
            a.startOfMonth('2024-02-10'),
            a.endOfMonth('2024-02-10'),
            a.getDaysInMonth('2024-02-10'),
          ]);
        },
      ],
    ],
  ),
  'DATE-A23-F14': actions(
    'Min, max and disabled-date comparisons via adapter',
    'Boundaries are inclusive at day granularity on every adapter.',
    [
      [
        'On min boundary',
        () =>
          j(
            ALL.map((id) =>
              isDayDisabled(A(id), '2024-03-10', '2024-03-10', '2024-03-12'),
            ),
          ),
      ],
      [
        'Before min',
        () =>
          j(ALL.map((id) => isDayDisabled(A(id), '2024-03-09', '2024-03-10'))),
      ],
    ],
  ),
  'DATE-A23-F17': actions(
    'Range picker span calculations via adapter',
    'Spans are counted in calendar days and min/max are enforced, also across DST.',
    [
      [
        'Across DST',
        () =>
          j(
            validateSpan(
              A('luxon', { zone: 'America/New_York' }),
              '2024-03-09',
              '2024-03-11',
            ),
          ),
      ],
      [
        'Too long',
        () => j(validateSpan(A('native'), '2024-03-01', '2024-03-20', 1, 7)),
      ],
    ],
  ),
  'DATE-A23-F18': actions(
    'Time zone and DST consistency suite',
    'Zone-aware adapters resolve the first valid instant; zone-less adapters just use UTC midnight.',
    [
      [
        'Apia (skipped day)',
        () => j(A('luxon', { zone: 'Pacific/Apia' }).startOfDay('2011-12-30')),
      ],
      ['date-fns (no zones)', () => j(A('date-fns').startOfDay('2011-12-30'))],
    ],
  ),
  'DATE-A23-F19': actions(
    'Cross-adapter conformance comparison view',
    'The same scenarios run against all five adapters; mismatches would be flagged.',
    [
      [
        'Compare',
        () => {
          const r = compareAdapters(ALL.map((id) => A(id)));
          return `${r.consistent ? 'all adapters match' : 'MISMATCH'} on ${r.rows.length} scenarios`;
        },
      ],
    ],
  ),
  'DATE-A23-F20': actions(
    'Tree-shaking: zero weight for unused adapters',
    'A package manifest passes when it is side-effect free and has one entry per adapter.',
    [
      [
        'Check manifest',
        () =>
          j(
            checkTreeShakable(
              {
                sideEffects: false,
                exports: Object.fromEntries(ALL.map((i) => [`./${i}`, {}])),
              },
              ALL,
            ),
          ),
      ],
      [
        'Missing entry',
        () =>
          j(checkTreeShakable({ sideEffects: false, exports: {} }, ['luxon'])),
      ],
    ],
  ),
  'DATE-A23-F21': {
    ...actions(
      'Lazy-loading an adapter',
      'The adapter can be a promise or factory; state goes loading then ready, or error.',
      [['Load', () => 'see log']],
    ),
    setup: (h) => {
      h.button('Load', () => {
        const states: string[] = [];
        void loadAdapter(async () => A('luxon'), {
          onState: (s) => states.push(s),
        }).then((a) => h.log(`${states.join(' > ')}: ${a?.id}`));
      });
      h.button('Fail', () => {
        const states: string[] = [];
        void loadAdapter(Promise.reject(new Error('offline')), {
          onState: (s) => states.push(s),
        }).then(() => h.log(states.join(' > ')));
      });
    },
  },
  'DATE-A23-F23': actions(
    'Adapter conformance test kit',
    'runAdapterConformance returns a report for any adapter, including custom ones.',
    [
      [
        'Run on dayjs',
        () => {
          const r = runAdapterConformance(A('dayjs'));
          return `${r.pass} pass, ${r.fail} fail, conformant ${r.conformant}`;
        },
      ],
      [
        'Broken adapter',
        () => {
          const r = runAdapterConformance({
            ...A('native'),
            addDays: () => 'x',
          });
          return `${r.fail} fail, conformant ${r.conformant}`;
        },
      ],
    ],
  ),
  'DATE-A23-F24': actions(
    'Runtime adapter switching with value conversion',
    'The value converts through ISO when the adapter changes.',
    [
      [
        'temporal to dayjs',
        () => String(convertDateValue('2024-03-15', A('temporal'), A('dayjs'))),
      ],
      [
        'null stays null',
        () => String(convertDateValue(null, A('temporal'), A('dayjs'))),
      ],
    ],
  ),
  'DATE-A23-F25': actions(
    'Nested providers and scoped adapters',
    'A nested provider overrides adapter or options; inheritOptions false isolates it.',
    [
      [
        'Inherit zone',
        () =>
          new AdapterProvider(A('luxon'), undefined, { zone: 'Europe/Paris' })
            .child(undefined, { locale: 'de' })
            .resolve().zone,
      ],
      [
        'Isolated',
        () =>
          new AdapterProvider(A('luxon'), undefined, { zone: 'Europe/Paris' })
            .child(undefined, {}, false)
            .resolve().zone,
      ],
    ],
  ),
  'DATE-A23-F26': actions(
    'Non-Gregorian calendars via capable adapters',
    'Adapters with calendar support take month lengths from the chosen calendar; others refuse.',
    [
      [
        'Hebrew month length',
        () =>
          String(
            A('temporal').withCalendar('hebrew').getDaysInMonth('2024-03-15'),
          ),
      ],
      [
        'date-fns refuses',
        () => {
          try {
            A('date-fns').withCalendar('hebrew');
            return 'ok';
          } catch (e) {
            return (e as Error).message;
          }
        },
      ],
    ],
  ),
  'DATE-A23-F27': actions(
    'Local-only adapter call tracing for debugging',
    'The tracer records method, arguments and timing to a local callback and sends nothing anywhere.',
    [
      [
        'Trace three calls',
        () => {
          const log: string[] = [];
          const a = traceAdapter(A('native'), (c) =>
            log.push(`${c.method}(${c.args.join(',')})`),
          );
          a.addDays('2024-01-01', 1);
          a.endOfMonth('2024-02-01');
          a.getWeek('2024-12-30');
          return log.join(' | ');
        },
      ],
    ],
  ),
  'DATE-A23-F28': actions(
    'Adapter performance benchmarks',
    'Common workloads are timed per adapter (relative cost, not a guarantee).',
    [['Benchmark', () => j(Object.keys(benchmarkAdapter(A('native'), 50)))]],
  ),
};
