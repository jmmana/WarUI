import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const day = Date.UTC(2024, 2, 15);
const timeOnly = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'iso',
  isoFormat: 'local',
  format: 'HH:mm',
  hourCycle: 'h23',
  defaultValue: '2024-03-15T10:15',
  today: day,
  now: () => Date.UTC(2024, 2, 15, 9, 7, 42),
  ...extra,
});
const stamped = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};

export const timeUiDemos: Record<string, Feature> = {
  'DATE-A06-F01': {
    title: 'Time-only input with hour and minute columns',
    behaviour:
      'The panel has an hours column (00-23) and a minutes column (00-59). Choosing a cell writes HH:mm and fires value-change.',
    props: timeOnly({ defaultValue: undefined, placeholder: 'Select time' }),
    setup: (h) => {
      stamped(h, ['value-change']);
      h.button('Readonly', () => {
        h.el.readonly = true;
        h.el.openWhenReadonly = true;
      });
    },
  },
  'DATE-A06-F02': {
    title: 'Seconds and milliseconds columns',
    behaviour:
      'The buttons add or remove the seconds and milliseconds columns; the input format follows.',
    props: timeOnly({
      showSeconds: true,
      format: 'HH:mm:ss',
      defaultValue: '2024-03-15T10:15:30',
    }),
    setup: (h) => {
      h.button('Show milliseconds', () => {
        h.el.showMilliseconds = true;
        h.el.format = 'HH:mm:ss.SSS';
        h.el.millisecondStep = 250;
      });
      h.button('Hide milliseconds', () => {
        h.el.showMilliseconds = false;
        h.el.format = 'HH:mm:ss';
      });
    },
  },
  'DATE-A06-F03': {
    title: '12-hour and 24-hour clocks with AM/PM',
    behaviour:
      'In h12 the hours run 12, 1-11 with an AM/PM column; in h23 they run 0-23. The stored value never changes.',
    props: timeOnly({
      hourCycle: 'h12',
      format: 'hh:mm a',
      defaultValue: '2024-03-15T14:30',
    }),
    setup: (h) => {
      h.button('h23', () => {
        h.el.hourCycle = 'h23';
        h.el.format = 'HH:mm';
      });
      h.button('h12', () => {
        h.el.hourCycle = 'h12';
        h.el.format = 'hh:mm a';
      });
      for (const locale of ['en-US', 'en-GB'])
        h.button(`auto ${locale}`, () => {
          h.el.hourCycle = 'auto';
          h.el.locale = locale;
          h.el.format = locale === 'en-US' ? 'hh:mm a' : 'HH:mm';
        });
    },
  },
  'DATE-A06-F04': {
    title: 'Hour, minute and second step intervals',
    behaviour:
      'With a minute step of 15 the minutes column shows 00, 15, 30 and 45. Use the buttons to change the steps.',
    props: timeOnly({ minuteStep: 15, showSeconds: true, secondStep: 15 }),
    setup: (h) => {
      h.button('Hours every 3', () => {
        h.el.hourStep = 3;
      });
      h.button('Minutes every 5', () => {
        h.el.minuteStep = 5;
      });
      h.button('Minutes every 30', () => {
        h.el.minuteStep = 30;
      });
    },
  },
  'DATE-A06-F05': {
    title: 'Now button',
    behaviour:
      'Now picks the clock time, frozen at 09:07:42. With step rounding it snaps to the minute step: nearest, floor or ceil.',
    props: timeOnly({
      showNowButton: true,
      nowRounding: 'step',
      minuteStep: 5,
      defaultValue: undefined,
    }),
    setup: (h) => {
      for (const rounding of ['nearest', 'floor', 'ceil'] as const)
        h.button(rounding, () => {
          h.el.stepRounding = rounding;
        });
      h.button('No rounding', () => {
        h.el.nowRounding = 'none';
      });
      h.button('Spanish label', () => {
        h.el.nowLabel = 'Ahora';
      });
    },
  },
  'DATE-A06-F06': {
    title: 'Segmented keyboard entry in the time input',
    behaviour:
      'Type digits to fill the focused segment; Up and Down step it. In h12, typing a or p sets the period.',
    props: timeOnly({
      showInput: true,
      inputMode: 'segments',
      hourCycle: 'h12',
      format: 'hh:mm a',
      defaultValue: undefined,
    }),
    setup: (h) => {
      stamped(h, ['segment-change', 'value-change']);
      h.button('A lone hour digit waits', () => {
        h.el.segmentedInput = true;
      });
      h.button('No partial values', () => {
        h.el.allowPartial = false;
      });
    },
  },
  'DATE-A06-F08': {
    title: 'Dropdown time slot list',
    behaviour:
      'One list of 30-minute slots between 08:00 and 12:00; each shows its duration from 10:00.',
    props: timeOnly({
      timeView: 'list',
      listInterval: 30,
      listStart: '08:00',
      listEnd: '12:00',
      durationFrom: '10:00',
    }),
    setup: (h) => {
      h.button('Every 60 minutes', () => {
        h.el.listInterval = 60;
      });
      h.button('Hide durations', () => {
        h.el.durationFrom = undefined;
      });
    },
  },
  'DATE-A06-F11': {
    title: 'Minimum and maximum time',
    behaviour:
      'Only 09:00 to 17:30 can be picked; hours and minutes outside are disabled.',
    props: timeOnly({ minTime: '09:00', maxTime: '17:30', minuteStep: 15 }),
    setup: (h) => {
      stamped(h, ['invalid', 'value-change']);
      h.button('Use list view', () => {
        h.el.timeView = 'list';
      });
    },
  },
  'DATE-A06-F12': {
    title: 'Disabled-time callback',
    behaviour:
      'A callback disables the 12:00 hour and every odd minute; the matching cells are disabled.',
    props: timeOnly({
      minuteStep: 1,
      isTimeDisabled: (unit: string, value: number) =>
        (unit === 'hour' && value === 12) ||
        (unit === 'minute' && value % 2 === 1),
    }),
  },
  'DATE-A06-F13': {
    title: 'Combined date and time panel layouts',
    behaviour:
      'The time panel sits beside, below or in a tab next to the calendar, before or after it.',
    props: {
      mode: 'datetime',
      isoFormat: 'local',
      format: 'yyyy-MM-dd HH:mm',
      hourCycle: 'h23',
      datetimeLayout: 'side-by-side',
      defaultValue: '2024-03-15T10:15',
      viewDate: day,
      today: day,
    },
    setup: (h) => {
      for (const layout of ['side-by-side', 'stacked', 'tabs'] as const)
        h.button(layout, () => {
          h.el.datetimeLayout = layout;
        });
      h.button('Time first', () => {
        h.el.timePanelPosition = 'start';
      });
      h.button('Time last', () => {
        h.el.timePanelPosition = 'end';
      });
    },
  },
  'DATE-A06-F14': {
    title: 'Default time for new date selections',
    behaviour:
      'With no value, picking a day sets 17:00. With preserve on, a later day keeps the chosen time.',
    props: {
      mode: 'datetime',
      isoFormat: 'local',
      format: 'yyyy-MM-dd HH:mm',
      hourCycle: 'h23',
      defaultTime: '17:00',
      defaultValue: undefined,
      preserveTimeOnDateChange: false,
      viewDate: day,
      today: day,
    },
    setup: (h) => {
      h.button('Toggle preserveTimeOnDateChange', () => {
        h.el.preserveTimeOnDateChange = !h.el.preserveTimeOnDateChange;
        h.log(`preserveTimeOnDateChange ${h.el.preserveTimeOnDateChange}`);
      });
    },
  },
  'DATE-A06-F15': {
    title: 'Instant commit vs. confirm/cancel footer',
    behaviour:
      'In confirm mode the time only changes after OK; Cancel discards the draft.',
    props: timeOnly({ commitMode: 'confirm', display: 'popup', open: true }),
    setup: (h) => {
      stamped(h, ['value-change']);
      h.button('Instant', () => {
        h.el.commitMode = 'immediate';
      });
      h.button('Confirm', () => {
        h.el.commitMode = 'confirm';
      });
      h.button('Close after the last column', () => {
        h.el.commitMode = 'immediate';
        h.el.closeOnSelect = true;
        h.el.closeOnTimeSelect = true;
      });
    },
  },
  'DATE-A06-F18': {
    title: 'Time value model and serialisation',
    behaviour:
      'The same time is emitted as a local ISO string, an epoch number or a Date; switch the type to compare.',
    props: timeOnly(),
    setup: (h) => {
      for (const type of ['iso', 'epoch', 'date'] as const)
        h.button(type, () => {
          h.el.valueType = type;
          h.log(`valueType ${type}`);
        });
    },
  },
  'DATE-A06-F19': {
    title: 'Time range selection (start and end time)',
    behaviour:
      'Picking a range shows a time field for each end; default times are 09:00 and 17:00.',
    props: {
      mode: 'datetime',
      selection: 'range',
      rangeTimes: true,
      defaultStartTime: '09:00',
      defaultEndTime: '17:00',
      hourCycle: 'h23',
      viewDate: day,
      today: day,
      defaultValue: undefined,
    },
    setup: (h) => stamped(h, ['range-change']),
  },
  'DATE-A06-F23': {
    title: 'Clearable time value',
    behaviour: 'The clear button empties the time and fires cleared.',
    props: timeOnly({ showInput: true, clearable: true }),
    setup: (h) => {
      stamped(h, ['cleared', 'value-change']);
      h.button('Clear the time only', () => {
        h.el.mode = 'datetime';
        h.el.format = 'yyyy-MM-dd HH:mm';
        h.el.clearTarget = 'timeOnly';
      });
    },
  },
  'DATE-A06-F24': {
    title: 'Time surface theming and density',
    behaviour: 'Switch density and accent; the columns follow the tokens.',
    props: timeOnly(),
    setup: (h) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        h.button(density, () => {
          h.el.density = density;
        });
    },
  },
};
