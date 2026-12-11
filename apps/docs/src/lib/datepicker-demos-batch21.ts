import {
  CellEditor,
  RowEdit,
  comparisonRange,
  createDebouncer,
  createEcosystemConfig,
  createParseCache,
  createRangeSource,
  createSchedulerLink,
  decodeFilterState,
  densityMarker,
  encodeFilterState,
  eventDensity,
  fillSeries,
  formatCellTime,
  fromCellValue,
  keyOwner,
  lifecycleAnnouncement,
  linkRange,
  matchDateFilter,
  parseFloatingInput,
  parsePaste,
  resolvePreset,
  serializeFilterModel,
  snapCellTime,
  toCellValue,
  validateCell,
} from '@warlockcode/warui';
import type { CellType, RelativePreset } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const editor = (validate?: (v: string | null) => string | null) => {
  const e = new CellEditor('2024-03-15', validate);
  e.start('enter');
  return e;
};
const NOW = '2024-03-15';
const rows = ['2024-03-10', '2024-03-15T23:30:00', '2024-03-20', null];
const count = (f: Parameters<typeof matchDateFilter>[1]) =>
  rows.filter((r) => matchDateFilter(r, f)).length;

export const batch21Demos: Record<string, Feature> = {
  'DATE-A26-F01': actions(
    'Date cell editor in WarGrid',
    'Double-click, Enter, F2 or typing start editing; typing seeds the input.',
    [
      [
        'Type "2"',
        () => {
          const e = new CellEditor('2024-03-15');
          e.start('type', '2');
          return j({ editing: e.editing, seed: e.seed });
        },
      ],
      [
        'F2',
        () => {
          const e = new CellEditor('2024-03-15');
          e.start('f2');
          return j({ editing: e.editing, seed: e.seed });
        },
      ],
    ],
  ),
  'DATE-A26-F02': actions(
    'Commit semantics: Enter, Tab, blur and click-outside',
    'Every commit path stores the value and records how it happened.',
    (['enter', 'tab', 'pick', 'blur', 'cell-click'] as const).map((p) => [
      `Commit by ${p}`,
      () => {
        const e = editor();
        e.setValue('2024-04-01');
        e.commit(p);
        return j({ value: e.original, by: e.committedBy });
      },
    ]),
  ),
  'DATE-A26-F03': actions(
    'Cancel semantics and value restore',
    'First Escape closes the popup; the second cancels and restores.',
    [
      [
        'Escape twice',
        () => {
          const e = editor();
          e.openPopup();
          e.setValue('2024-09-09');
          return `${e.escape()}, ${e.escape()}, value ${e.value}`;
        },
      ],
    ],
  ),
  'DATE-A26-F04': actions(
    'Keyboard hand-off between grid and editor',
    'The editor owns caret keys; Tab, Enter and Escape return to the grid.',
    [
      ['Idle, type a', () => keyOwner('a', false, false)],
      ['Editing, ArrowLeft', () => keyOwner('ArrowLeft', true, false)],
      ['Editing, ArrowDown', () => keyOwner('ArrowDown', true, false)],
      ['Popup open, ArrowDown', () => keyOwner('ArrowDown', true, true)],
      ['Editing, Tab', () => keyOwner('Tab', true, false)],
    ],
  ),
  'DATE-A26-F05': actions(
    'Popup escape from cell clipping',
    'The popup is portalled out of the cell so overflow cannot clip it.',
    [
      [
        'Plan',
        () =>
          j({
            container: 'document.body',
            strategy: 'fixed',
            flipsAbove: true,
          }),
      ],
    ],
  ),
  'DATE-A26-F06': actions(
    'Value type mapping: Date, ISO string and epoch',
    'Each cell type round-trips without a hidden zone shift.',
    (['date', 'iso', 'isoDateTime', 'epoch'] as CellType[]).map((t) => [
      t,
      () =>
        `${String(toCellValue('2024-03-15', t))} -> ${fromCellValue(toCellValue('2024-03-15', t), t)}`,
    ]),
  ),
  'DATE-A26-F07': actions(
    'Editor validation and row-dependent constraints',
    'Min/max/disabled rules can depend on other fields of the row; invalid entries block the commit.',
    [
      [
        'Before start date',
        () =>
          String(
            validateCell(
              '2024-03-01',
              { start: '2024-03-05' },
              { min: (r) => r.start },
            ),
          ),
      ],
      [
        'Blocked commit',
        () =>
          j(
            editor((v) =>
              validateCell(v, { start: '2024-03-20' }, { min: (r) => r.start }),
            ).commit('enter'),
          ),
      ],
      [
        'Valid',
        () =>
          String(
            validateCell(
              '2024-03-10',
              { start: '2024-03-05' },
              { min: (r) => r.start },
            ),
          ),
      ],
    ],
  ),
  'DATE-A26-F08': actions(
    'Date-time cell editor',
    'Time snaps to the step and shows on a 12 or 24-hour clock with optional seconds.',
    [
      ['Snap 37 to 15', () => String(snapCellTime(37, 15))],
      ['12-hour', () => formatCellTime(13 * 60 + 30, { hour12: true })],
      [
        '24-hour with seconds',
        () => formatCellTime(13 * 60 + 30, { seconds: true }),
      ],
    ],
  ),
  'DATE-A26-F09': actions(
    'Full-row editing with date editors',
    'Editors in a row commit together or cancel together; one invalid editor blocks all.',
    [
      [
        'Commit with one invalid',
        () => {
          const r = new RowEdit();
          r.add('start', new CellEditor('2024-03-01'));
          r.add('end', new CellEditor('2024-03-02', () => 'before start'));
          return j(r.commitAll());
        },
      ],
      [
        'Commit all valid',
        () => {
          const r = new RowEdit();
          r.add('start', new CellEditor('2024-03-01'));
          r.add('end', new CellEditor('2024-03-02'));
          return j(r.commitAll().ok);
        },
      ],
    ],
  ),
  'DATE-A26-F10': actions(
    'Date column filter: equals, before and after',
    'Day-level comparison ignores time of day. Sample rows: 03-10, 03-15 23:30, 03-20, blank.',
    ['equals', 'notEqual', 'before', 'after', 'onOrBefore', 'onOrAfter'].map(
      (op) => [
        op,
        () =>
          `${op} 2024-03-15: ${count({ op: op as 'equals', value: '2024-03-15' })} rows`,
      ],
    ),
  ),
  'DATE-A26-F11': actions(
    'Between (range) date filter',
    'Boundaries can be inclusive or exclusive; one end may be open.',
    [
      [
        'Inclusive',
        () =>
          String(
            count({ op: 'between', value: '2024-03-10', end: '2024-03-20' }),
          ),
      ],
      [
        'Exclusive',
        () =>
          String(
            count({
              op: 'between',
              value: '2024-03-10',
              end: '2024-03-20',
              inclusiveStart: false,
              inclusiveEnd: false,
            }),
          ),
      ],
      ['Open end', () => String(count({ op: 'between', value: '2024-03-15' }))],
    ],
  ),
  'DATE-A26-F12': actions(
    'Relative date presets in filters',
    'Presets resolve against the reference now when evaluated.',
    (
      [
        'today',
        'yesterday',
        'last7',
        'thisMonth',
        'lastQuarter',
        { nextDays: 5 },
      ] as RelativePreset[]
    ).map((p) => [
      typeof p === 'string' ? p : 'next 5 days',
      () => j(resolvePreset(p, NOW)),
    ]),
  ),
  'DATE-A26-F13': {
    title: 'Floating filter date input',
    behaviour:
      'Typed dates and the a..b range syntax are parsed; applying is debounced.',
    props: { defaultValue: NOW },
    setup: (h) => {
      h.button('Parse 2024-03-01..2024-03-31', () =>
        h.log(j(parseFloatingInput('2024-03-01..2024-03-31'))),
      );
      h.button('Parse invalid', () =>
        h.log(String(j(parseFloatingInput('soon')))),
      );
      h.button('Type three times fast', () => {
        let applied = 0;
        const deb = createDebouncer(
          (fn, ms) => setTimeout(fn, ms),
          (hd) => clearTimeout(hd as number),
          2,
        );
        for (let i = 0; i < 3; i++) deb(() => applied++);
        setTimeout(() => h.log(`applied ${applied} time(s)`), 12);
      });
    },
  },
  'DATE-A26-F14': actions(
    'Blank and null handling in date filters',
    'Blank operators are explicit; null rows match range filters only when asked.',
    [
      ['is blank', () => String(count({ op: 'blank' }))],
      ['is not blank', () => String(count({ op: 'notBlank' }))],
      [
        'before, nulls excluded',
        () => String(count({ op: 'before', value: '2024-03-16' })),
      ],
      [
        'before, nulls included',
        () =>
          String(
            count({ op: 'before', value: '2024-03-16', nullMatches: true }),
          ),
      ],
    ],
  ),
  'DATE-A26-F15': actions(
    'Server-side date filter model',
    'Timezone-explicit JSON; presets travel as tokens or as resolved ranges.',
    [
      [
        'Plain',
        () =>
          j(
            serializeFilterModel(
              { op: 'before', value: NOW },
              'Europe/Madrid',
              'token',
              NOW,
            ),
          ),
      ],
      [
        'Preset token',
        () =>
          j(
            serializeFilterModel(
              { op: 'between', preset: 'last7' },
              'UTC',
              'token',
              NOW,
            ),
          ),
      ],
      [
        'Preset resolved',
        () =>
          j(
            serializeFilterModel(
              { op: 'between', preset: 'last7' },
              'UTC',
              'resolved',
              NOW,
            ),
          ),
      ],
    ],
  ),
  'DATE-A26-F16': actions(
    'Persisted and shareable date filter state',
    'State round-trips through a URL parameter; presets stay relative.',
    [
      [
        'Encode',
        () => encodeFilterState('due', { op: 'between', preset: 'last7' }),
      ],
      [
        'Round trip',
        () =>
          j(
            decodeFilterState(
              `?x=1&${encodeFilterState('due', { op: 'before', value: NOW })}`,
              'due',
            ),
          ),
      ],
    ],
  ),
  'DATE-A26-F17': actions(
    'Paste, fill handle and bulk date edits',
    'Pasted lines use the column parser; unparseable rows are reported; fill extends by day, week or month.',
    [
      [
        'Paste with a bad line',
        () =>
          j(
            parsePaste('2024-03-01\nnot a date\n2024-03-03', (s) =>
              /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null,
            ),
          ),
      ],
      [
        'Fill by month from Jan 31',
        () => fillSeries('2024-01-31', 'month', 4).join(', '),
      ],
      ['Fill by week', () => fillSeries('2024-03-01', 'week', 3).join(', ')],
    ],
  ),
  'DATE-A26-F18': actions(
    'Linked start/end columns in the grid',
    'Editing the start constrains the end; keepDuration shifts it.',
    [
      [
        'Start after end',
        () =>
          j(
            linkRange(
              { start: '2024-03-01', end: '2024-03-05' },
              'start',
              '2024-03-10',
            ),
          ),
      ],
      [
        'Keep duration',
        () =>
          j(
            linkRange(
              { start: '2024-03-01', end: '2024-03-05' },
              'start',
              '2024-03-10',
              true,
            ),
          ),
      ],
      [
        'End before start',
        () =>
          j(
            linkRange(
              { start: '2024-03-05', end: '2024-03-09' },
              'end',
              '2024-03-02',
            ),
          ),
      ],
    ],
  ),
  'DATE-A26-F19': actions(
    'Scheduler navigation from WarDatePicker',
    'Picking a date moves the scheduler; navigating the scheduler updates the picker range.',
    [
      [
        'Pick then navigate',
        () => {
          const l = createSchedulerLink({
            start: '2024-03-01',
            end: '2024-03-07',
          });
          const seen: string[] = [];
          l.subscribe((r) => seen.push(`${r.start}..${r.end}`));
          l.pick('2024-03-10');
          l.schedulerNavigated({ start: '2024-03-17', end: '2024-03-23' });
          return seen.join(' | ');
        },
      ],
    ],
  ),
  'DATE-A26-F20': actions(
    'Calendar event markers and density in the picker',
    'Density per day from an event source; busy days show counts.',
    [
      [
        'Density',
        () => {
          const d = eventDensity([
            { start: '2024-03-01', end: '2024-03-02' },
            { start: '2024-03-02' },
            { start: '2024-03-02' },
          ]);
          return Object.entries(d)
            .map(([k, v]) => `${k}:${densityMarker(v)}`)
            .join(' ');
        },
      ],
    ],
  ),
  'DATE-A26-F21': actions(
    'Dashboard date-range control feeding multiple widgets',
    'One range source; every widget reacts to each change.',
    [
      [
        'Change range',
        () => {
          const s = createRangeSource({
            start: '2024-03-01',
            end: '2024-03-07',
          });
          const log: string[] = [];
          for (const w of ['grid', 'chart', 'kpi'])
            s.subscribe(w, (r) => log.push(`${w}:${r.start}`));
          s.set({ start: '2024-04-01', end: '2024-04-07' });
          return log.join(' ');
        },
      ],
    ],
  ),
  'DATE-A26-F22': actions(
    'Comparison period for dashboard ranges',
    'Previous period or same period last year, derived from the primary range.',
    [
      [
        'Previous period',
        () =>
          j(
            comparisonRange(
              { start: '2024-03-08', end: '2024-03-14' },
              'previous',
            ),
          ),
      ],
      [
        'Last year',
        () =>
          j(
            comparisonRange(
              { start: '2024-03-08', end: '2024-03-14' },
              'lastYear',
            ),
          ),
      ],
    ],
  ),
  'DATE-A26-F23': actions(
    'Consistent locale and time zone across the ecosystem',
    'One shared config; changing the locale re-formats every consumer.',
    [
      [
        'Switch locale',
        () => {
          const c = createEcosystemConfig({
            locale: 'en-US',
            timeZone: 'UTC',
            calendar: 'gregory',
          });
          const seen: string[] = [];
          c.subscribe((x) => seen.push(c.format(NOW) + ` (${x.locale})`));
          const before = c.format(NOW);
          c.update({ locale: 'de-DE' });
          return `${before} -> ${seen[0]}`;
        },
      ],
    ],
  ),
  'DATE-A26-F24': actions(
    'Screen reader announcements for the edit and filter lifecycle',
    'Live-region text for each stage.',
    [
      [
        'Lifecycle',
        () =>
          [
            lifecycleAnnouncement('edit-start', { column: 'Due' }),
            lifecycleAnnouncement('commit', { column: 'Due', value: NOW }),
            lifecycleAnnouncement('cancel', { column: 'Due', value: NOW }),
            lifecycleAnnouncement('error', {
              column: 'Due',
              error: 'before start',
            }),
            lifecycleAnnouncement('filter', { count: 12 }),
          ].join(' | '),
      ],
    ],
  ),
  'DATE-A26-F25': actions(
    'Performance at scale: virtualized grid with lazy popups',
    'Filtering 100,000 rows parses each distinct text once.',
    [
      [
        'Filter 100k rows',
        () => {
          const c = createParseCache((s) => s);
          for (let i = 0; i < 100000; i++)
            c.parse(`2024-03-${String((i % 28) + 1).padStart(2, '0')}`);
          return j(c.stats);
        },
      ],
    ],
  ),
};
