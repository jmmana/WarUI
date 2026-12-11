import {
  checkComposition,
  createCalendar,
  createCalendarContext,
  createCalendarGrid,
  createPopoverComposition,
  createSegmentField,
  createTimePanel,
  dateSegmentOrder,
  formEntries,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions, matrix } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const cal = () =>
  createCalendar({ defaultValue: '2024-03-15', today: '2024-03-10' });
const weekOf = (c: ReturnType<typeof createCalendar>) =>
  c.state.weeks.map((w) => w.length).join(',');

export const batch17Demos: Record<string, Feature> = {
  'DATE-A22-F02': actions(
    'Standalone WarCalendar component',
    'A calendar with no input, popup or parsing: value, selectionMode-free selection, min/max and disabled predicate through one small state object.',
    [
      [
        'Select 18th',
        () => {
          const c = cal();
          c.actions.select('2024-03-18');
          return `value ${c.state.value}`;
        },
      ],
      [
        'Select past maxDate',
        () =>
          `accepted: ${createCalendar({ defaultValue: '2024-03-15', maxDate: '2024-03-20' }).actions.select('2024-03-25')}`,
      ],
      ['Weeks', () => `rows of ${weekOf(cal())}`],
    ],
  ),
  'DATE-A22-F06': actions(
    'Standalone time panel (WarTimePanel)',
    'Hour, minute, optional second and AM/PM columns honouring hour cycle and step intervals.',
    [
      [
        '12-hour, 15 min',
        () =>
          j(
            createTimePanel({ hourCycle: 12, minuteStep: 15 }).columns.map(
              (c) => `${c.kind}:${c.options.length}`,
            ),
          ),
      ],
      [
        'With seconds',
        () =>
          j(
            createTimePanel({ showSeconds: true, secondStep: 15 }).columns.map(
              (c) => c.kind,
            ),
          ),
      ],
      [
        'Before minTime',
        () =>
          `disabled: ${createTimePanel({ minTime: '09:00' }).isTimeDisabled('08:15')}`,
      ],
    ],
  ),
  'DATE-A22-F08': actions(
    'Input-only date field (WarDateField)',
    'Editable day, month and year segments in locale order with stepping and partial values.',
    [
      ['en-US order', () => dateSegmentOrder('en-US').join('/')],
      ['de-DE order', () => dateSegmentOrder('de-DE').join('/')],
      [
        'Step day past 31',
        () => {
          const f = createSegmentField(['month', 'day', 'year'], {
            month: 1,
            day: 31,
            year: 2024,
          });
          f.step('day', 1);
          return `day ${f.segments[1]!.value}`;
        },
      ],
      [
        'Feb 30',
        () =>
          createSegmentField(['month', 'day', 'year'], {
            month: 2,
            day: 30,
            year: 2024,
          }).validationState,
      ],
    ],
  ),
  'DATE-A22-F09': actions(
    'Input-only time field (WarTimeField)',
    'Hour, minute and meridiem segments sharing the segment engine with the date field.',
    [
      [
        'Step minute',
        () => {
          const f = createSegmentField(['hour', 'minute'], {
            hour: 9,
            minute: 59,
          });
          f.step('minute', 1);
          return `minute ${f.segments[1]!.value}`;
        },
      ],
      [
        'Reject hour 25',
        () =>
          `accepted: ${createSegmentField(['hour']).setSegment('hour', 25)}`,
      ],
    ],
  ),
  'DATE-A22-F10': actions(
    'Native form integration for standalone parts',
    'Hidden-input entries and required validation for single values and ranges, with custom range names.',
    [
      ['Single', () => j(formEntries('day', '2024-03-15'))],
      [
        'Range names',
        () =>
          j(
            formEntries(
              'stay',
              { start: '2024-03-01', end: '2024-03-05' },
              { rangeNames: ['from', 'to'] },
            ),
          ),
      ],
      [
        'Required empty',
        () => `valid: ${formEntries('day', null, { required: true }).valid}`,
      ],
    ],
  ),
  'DATE-A22-F12': actions(
    'Composable header sub-part',
    'Heading, previous and next are independent parts driven by the same state, so they can be reordered or replaced.',
    [
      [
        'Navigate',
        () => {
          const c = cal();
          const g = createCalendarGrid(c, 'March');
          g.getNextButtonProps().onClick();
          return `${c.state.visibleMonth} ${j(g.getHeadingProps())}`;
        },
      ],
    ],
  ),
  'DATE-A22-F13': actions(
    'Grid and cell sub-parts',
    'Grid, row and cell prop getters build the table explicitly while keyboard and selection stay in the engine.',
    [
      [
        'Cell props',
        () =>
          j(
            createCalendarGrid(cal(), 'March').getCellProps(
              cal().state.weeks[2]![4]!,
            ),
          ),
      ],
      [
        'Grid props',
        () => j(createCalendarGrid(cal(), 'March').getGridProps()),
      ],
    ],
  ),
  'DATE-A22-F18': actions(
    'Root context and free-form custom layout',
    'A root context shares one calendar with any sub-part registered in its subtree.',
    [
      [
        'Register parts',
        () => {
          const c = createCalendarContext(cal());
          c.register('presets', {});
          c.register('timePanel', {});
          return c.names.join(', ');
        },
      ],
    ],
  ),
  'DATE-A22-F19': actions(
    'Date field and calendar in a custom popover',
    'App-owned popover: opening focuses the calendar, selecting or dismissing returns focus to the field.',
    [
      [
        'Open, select',
        () => {
          const p = createPopoverComposition();
          p.open();
          p.select('2024-03-18');
          return j(p.state);
        },
      ],
      [
        'Open, dismiss',
        () => {
          const p = createPopoverComposition();
          p.open();
          p.dismiss();
          return p.state.events.join(' > ');
        },
      ],
    ],
  ),
  'DATE-A22-F21': actions(
    'Headless useCalendar state hook',
    'Weeks with day flags, visible month, value and actions with no markup.',
    [
      [
        'Snapshot',
        () => {
          const s = cal().state;
          return j({
            month: s.visibleMonth,
            rows: s.weeks.length,
            value: s.value,
          });
        },
      ],
      [
        'Next month',
        () => {
          const c = cal();
          c.actions.next();
          return c.state.visibleMonth;
        },
      ],
    ],
  ),
  'DATE-A22-F22': actions(
    'Headless grid keyboard and ARIA prop getters',
    'Arrow keys, Page keys and Enter run through onKeyDown on top of useCalendar state.',
    [
      [
        'Arrow down',
        () => {
          const c = cal();
          createCalendarGrid(c, 'x').onKeyDown('ArrowDown');
          return c.state.focused;
        },
      ],
      [
        'PageDown',
        () => {
          const c = cal();
          createCalendarGrid(c, 'x').onKeyDown('PageDown');
          return c.state.focused;
        },
      ],
      [
        'Enter selects',
        () => {
          const c = cal();
          const g = createCalendarGrid(c, 'x');
          g.onKeyDown('ArrowRight');
          g.onKeyDown('Enter');
          return String(c.state.value);
        },
      ],
    ],
  ),
  'DATE-A22-F23': actions(
    'Headless useDateField segment hook',
    'Segment state plus spinbutton prop getters for custom date or time inputs.',
    [
      [
        'Segment props',
        () =>
          j(
            createSegmentField(['month'], { month: 3 }).getSegmentProps(
              'month',
            ),
          ),
      ],
    ],
  ),
  'DATE-A22-F24': actions(
    'Headless useTimePanel hook',
    'Column option lists, disabled states and listbox prop getters.',
    [
      [
        'Option props',
        () => j(createTimePanel().getOptionProps('hour', 9, true)),
      ],
      ['Column props', () => j(createTimePanel().getColumnProps('minute'))],
    ],
  ),
  'DATE-A22-F25': actions(
    'Fully custom UI built from primitives (week strip)',
    'A week strip made only from the headless hooks keeps keyboard, ARIA and selection guarantees.',
    [
      [
        'Week view',
        () => {
          const c = createCalendar({
            view: 'week',
            defaultValue: '2024-03-15',
          });
          return weekOf(c);
        },
      ],
      [
        'Next week',
        () => {
          const c = createCalendar({
            view: 'week',
            defaultValue: '2024-03-15',
          });
          c.actions.nextWeek();
          return c.state.weeks[0]![0]!.iso;
        },
      ],
    ],
  ),
  'DATE-A22-F26': actions(
    'Dev-mode accessibility guards for compositions',
    'Broken compositions produce actionable warning codes.',
    [
      [
        'Broken composition',
        () =>
          checkComposition([{ kind: 'cell', tabStops: 2, spreadProps: false }])
            .map((w) => w.code)
            .join(', '),
      ],
      [
        'Good composition',
        () =>
          `${checkComposition([{ kind: 'heading' }, { kind: 'label' }]).length} warnings`,
      ],
    ],
  ),
  'DATE-A22-F27': matrix('Composition conformance matrix', [
    [
      'one tab stop',
      '0',
      () =>
        String(
          checkComposition([{ kind: 'heading' }, { kind: 'label' }]).length,
        ),
    ],
    [
      'grid arrow navigation',
      '2024-03-22',
      () => {
        const c = cal();
        createCalendarGrid(c, 'x').onKeyDown('ArrowDown');
        return c.state.focused;
      },
    ],
  ]),
};
