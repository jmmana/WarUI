import { html } from 'lit';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 15, 13, 52);
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  display: 'inline',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail ?? null)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};
const toggle = (h: Harness, prop: string) =>
  h.button(`Toggle ${prop}`, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = !el[prop];
    h.log(`${prop} = ${String(el[prop])}`);
  });

export const timeDemos6: Record<string, Feature> = {
  'TIME-A03-F05': {
    title: 'Column keyboard navigation and typeahead',
    behaviour:
      'Focus a column: arrows move the active option (wrapping with wrapNavigation), PageUp and PageDown move by pageSize, Home and End jump to enabled ends, digits search with a timeout, Left and Right change column. Moving never chooses; click, Enter or Space does.',
    props: time({ minTime: '06:00', maxTime: '22:00' }),
    setup: (h) => {
      log(h, 'active-change', 'value-change');
      options(h, 'typeaheadTimeout', [500, 1000, 1500]);
      options(h, 'pageSize', [5, 10, 15]);
      toggle(h, 'wrapNavigation');
    },
  },
  'TIME-A03-F06': {
    title: 'Analog clock face click selection',
    behaviour:
      'Click an hour and the dial moves on to minutes. The header buttons switch the dial; with a 24-hour clock and the inner ring on, 13 to 00 sit on the inner ring.',
    props: time({
      timeView: 'clock',
      hourCycle: 'h12',
      format: 'hh:mm a',
      defaultValue: '10:10',
      minuteStep: 5,
    }),
    setup: (h) => {
      log(h, 'clock-view-change', 'value-change');
      options(h, 'hourCycle', ['h12', 'h23']);
      toggle(h, 'clockAutoAdvance');
      toggle(h, 'clockInnerRing');
    },
  },
  'TIME-A03-F07': {
    title: 'Analog clock drag with snapping',
    behaviour:
      'Press on the dial and drag: the header previews the snapped value and value-change fires once on release. clockDrag=false leaves clicks only.',
    props: time({
      timeView: 'clock',
      defaultValue: '10:10',
      dragSnap: 'step',
      minuteStep: 5,
    }),
    script: "picker.dragSnap = 'step'; // or 'label'",
    setup: (h) => {
      h.el.shadowRoot
        ?.querySelector<HTMLElement>('[part=clock-minute]')
        ?.click();
      log(h, 'drag-start', 'drag-end', 'value-change');
      toggle(h, 'clockDrag');
      options(h, 'dragSnap', ['step', 'label']);
      options(h, 'minuteStep', [1, 5, 15]);
    },
  },
  'TIME-A03-F08': {
    title: 'Time-slot list mode',
    behaviour:
      'A list of slots between listStart and listEnd; with durationFrom each slot shows the elapsed time, localized. The selected slot is centred when the list renders.',
    props: time({
      timeView: 'list',
      listInterval: 30,
      listStart: '08:00',
      listEnd: '18:00',
      defaultValue: '12:00',
    }),
    setup: (h) => {
      options(h, 'listInterval', [15, 30, 60]);
      h.button('Show duration from 08:00', () => {
        h.el.durationFrom = '08:00';
      });
      h.button('Hide duration', () => {
        h.el.durationFrom = undefined;
      });
      log(h, 'value-change');
    },
  },
  'TIME-A03-F09': {
    title: 'Spinner / stepper mode',
    behaviour:
      'Each tap is one step; hold to repeat and accelerate. At a bound the button is disabled unless stepperWrap is on; stepperCarry rolls minutes into the hour. The fields can be typed in.',
    props: time({
      timeView: 'stepper',
      defaultValue: '07:55',
      minuteStep: 5,
      stepperWrap: true,
      stepperCarry: false,
    }),
    setup: (h) => {
      log(h, 'value-change');
      toggle(h, 'stepperWrap');
      toggle(h, 'stepperCarry');
      options(h, 'stepperRepeatDelay', [300, 500]);
      options(h, 'minuteStep', [1, 5, 15]);
    },
  },
  'TIME-A03-F10': {
    title: "'Now' shortcut",
    behaviour:
      'The injected clock says 13:52 UTC. Now rounds to the 15-minute step by the chosen rounding, can read another time zone, and is disabled (or moves to the nearest allowed time) outside the allowed range.',
    props: time({
      showNowButton: true,
      nowRounding: 'step',
      stepRounding: 'nearest',
      minuteStep: 15,
      defaultValue: undefined,
    }),
    setup: (h) => {
      log(h, 'now', 'value-change');
      options(h, 'stepRounding', ['nearest', 'floor', 'ceil']);
      options(h, 'nowTimeZone', ['UTC', 'Asia/Tokyo', 'America/New_York']);
      toggle(h, 'showNowButton');
      h.button('maxTime = 12:00', () => {
        h.el.maxTime = '12:00';
      });
      options(h, 'nowFallback', ['none', 'nearest']);
    },
  },
  'TIME-A03-F16': {
    title: 'View switching and multi-view toolbar',
    behaviour:
      'The toolbar toggles between the allowed views; the value is kept and time-view-change reports the new and previous view. With timeViewControlled the parent decides.',
    props: time({
      timeViews: ['clock', 'columns', 'stepper'],
      timeView: 'clock',
    }),
    setup: (h) => {
      log(h, 'time-view-change', 'value-change');
      toggle(h, 'showViewToggle');
      toggle(h, 'timeViewControlled');
      h.button('Parent: show list', () => {
        h.el.timeViews = ['clock', 'columns', 'stepper', 'list'];
        h.el.timeView = 'list';
      });
    },
  },
  'TIME-A03-F18': {
    title: 'Custom cell and slot rendering',
    behaviour:
      "Slots show availability text from slotMeta, peak hours get a class and the accessible name includes the availability. Option roles, selection and keyboard stay the picker's.",
    props: time({
      timeView: 'list',
      listStart: '08:00',
      listEnd: '12:00',
      slotMeta: {
        '09:00': { left: 0 },
        '09:30': { left: 2 },
        '10:00': { left: 5 },
      },
      renderSlot: (c: { time: string; meta?: { left?: number } }) =>
        html`${c.time}
          <small
            >${c.meta?.left === undefined ? '' : `${c.meta.left} left`}</small
          >`,
      slotClassName: (c: { hour: number }) =>
        c.hour >= 9 && c.hour < 11 ? 'peak' : '',
      getOptionLabel: (c: { time: string; meta?: { left?: number } }) =>
        `${c.time}${c.meta?.left === undefined ? '' : `, ${c.meta.left} places left`}`,
    }),
    setup: (h) => {
      log(h, 'value-change');
      h.button('Toggle custom renderSlot', () => {
        const el = h.el;
        el.renderSlot = el.renderSlot ? undefined : (c) => `${c.time} *`;
      });
    },
  },
  'TIME-A03-F21': {
    title: 'Imperative API and lifecycle events',
    behaviour:
      'The buttons call show, close(reason), setTimeView, scrollToTime and getPendingValue; the log shows the lifecycle events in order. In confirm mode accept comes before value-change and close.',
    props: time({
      display: 'popup',
      commitMode: 'confirm',
      timeViews: ['columns', 'list'],
      timeView: 'list',
      listStart: '00:00',
      listEnd: '23:30',
    }),
    setup: (h) => {
      log(
        h,
        'open-change',
        'close',
        'accept',
        'cancel',
        'value-change',
        'time-view-change',
      );
      h.button('show()', () => {
        h.el.show();
      });
      h.button('close("programmatic")', () => {
        h.el.close('programmatic');
      });
      h.button('setTimeView(columns)', () => {
        h.el.setTimeView('columns');
      });
      h.button('setTimeView(list)', () => {
        h.el.setTimeView('list');
      });
      h.button('scrollToTime(15:30)', () => {
        h.log(`scrolled: ${String(h.el.scrollToTime('15:30'))}`);
      });
      h.button('getPendingValue()', () => {
        h.log(`pending: ${String(h.el.getPendingValue())}`);
      });
    },
  },
};
