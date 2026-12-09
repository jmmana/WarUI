import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};

export const timeDemos3: Record<string, Feature> = {
  'TIME-A03-F01': {
    title: 'Scrollable hour and minute columns',
    behaviour:
      'Hours and minutes are two scrollable columns; picking a cell updates the value.',
    props: time({ pickerStyle: 'wheel', display: 'inline' }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A03-F02': {
    title: 'Seconds column and step granularity',
    behaviour: 'Seconds are shown and the minute and second columns use steps.',
    props: time({
      pickerStyle: 'wheel',
      display: 'inline',
      showSeconds: true,
      format: 'HH:mm:ss',
      minuteStep: 15,
      secondStep: 10,
      defaultValue: '10:30:10',
    }),
    setup: (h) => options(h, 'minuteStep', [1, 5, 15, 30]),
  },
  'TIME-A03-F03': {
    title: '12/24-hour format with meridiem column',
    behaviour:
      'In 12-hour mode the columns show an AM/PM period; the stored value stays 24-hour.',
    props: time({
      pickerStyle: 'wheel',
      display: 'inline',
      hourCycle: 'h12',
      format: 'hh:mm a',
      defaultValue: '14:30',
    }),
    setup: (h) => {
      options(h, 'hourCycle', ['h12', 'h23']);
      log(h, 'value-change');
    },
  },
  'TIME-A03-F04': {
    title: 'Disabled times and min/max bounds in the columns',
    behaviour:
      'Times before 09:00, after 17:00 and during lunch cannot be chosen in the columns.',
    props: time({
      pickerStyle: 'wheel',
      display: 'inline',
      minTime: '09:00',
      maxTime: '17:00',
      disabledTimes: [{ start: '12:00', end: '13:00', reason: 'Lunch' }],
      defaultValue: '10:00',
    }),
  },
  'TIME-A03-F11': {
    title: 'OK/Cancel action bar and commit modes',
    behaviour:
      'With confirm mode the value only changes when OK is pressed; Cancel discards the draft.',
    props: time({ commitMode: 'confirm', display: 'popup' }),
    setup: (h) => {
      options(h, 'commitMode', ['immediate', 'confirm']);
      log(h, 'value-change', 'cancel');
    },
  },
  'TIME-A03-F12': {
    title: 'Inline (static) variant',
    behaviour:
      'The time panel is always visible and can be made read-only or disabled.',
    props: time({ display: 'inline' }),
    setup: (h) => {
      h.button('readonly', () => {
        h.el.readonly = !h.el.readonly;
      });
      h.button('disabled', () => {
        h.el.disabled = !h.el.disabled;
      });
    },
  },
  'TIME-A03-F13': {
    title: 'Desktop popover variant',
    behaviour:
      'The panel opens as a popover under the field and flips when there is no room.',
    props: time({
      display: 'popup',
      variant: 'desktop',
      placement: 'bottom-start',
    }),
    setup: (h) => {
      options(h, 'placement', [
        'bottom-start',
        'bottom-end',
        'top-start',
        'top-end',
      ]);
      log(h, 'open', 'close');
    },
  },
  'TIME-A03-F14': {
    title: 'Responsive mobile presentation',
    behaviour:
      'Below the mobile breakpoint the panel is presented as a mobile dialog.',
    props: time({ display: 'popup', variant: 'auto', mobileBreakpoint: 640 }),
    setup: (h) => options(h, 'variant', ['auto', 'desktop', 'mobile']),
  },
  'TIME-A03-F15': {
    title: 'Native input fallback',
    behaviour:
      'On touch devices with nativeFallback=auto the native time input is used.',
    props: time({ nativeFallback: 'auto' }),
    setup: (h) => options(h, 'nativeFallback', ['auto', 'never']),
  },
  'TIME-A03-F17': {
    title: 'Looping wheel columns',
    behaviour: 'The hour and minute columns wrap around at the ends.',
    props: time({ pickerStyle: 'wheel', wheelLoop: true, display: 'inline' }),
    setup: (h) => {
      h.button('toggle loop', () => {
        h.el.wheelLoop = !h.el.wheelLoop;
      });
    },
  },
  'TIME-A03-F19': {
    title: 'Localized numerals and RTL layout',
    behaviour:
      'Arabic locale with native digits and a right-to-left layout for the field.',
    props: time({
      locale: 'ar-EG',
      numberingSystem: 'arab',
      display: 'inline',
    }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
      options(h, 'locale', ['ar-EG', 'en-US', 'de-DE']);
    },
  },
  'TIME-A03-F20': {
    title: 'Density and reduced motion',
    behaviour:
      'Compact density shrinks the cells; noAnimation turns popup animation off.',
    props: time({ density: 'compact', noAnimation: true, display: 'inline' }),
    setup: (h) => options(h, 'density', ['compact', 'comfortable']),
  },
  'TIME-A07-F04': {
    title: 'Combobox pattern for the popup trigger',
    behaviour:
      'The field is a combobox that reports whether its popup is expanded.',
    props: time({ display: 'popup' }),
    setup: (h) => log(h, 'open', 'close'),
  },
  'TIME-A07-F07': {
    title: 'Focus return on close',
    behaviour:
      'Closing the popup with Escape returns focus to the field unless noReturnFocus is set.',
    props: time({ display: 'popup' }),
    setup: (h) => {
      h.button('toggle noReturnFocus', () => {
        h.el.noReturnFocus = !h.el.noReturnFocus;
        h.log(`noReturnFocus = ${String(h.el.noReturnFocus)}`);
      });
    },
  },
  'TIME-A07-F21': {
    title: 'Keyboard map and in-component shortcut help',
    behaviour: 'A shortcut help panel lists the keys the picker responds to.',
    props: time({ shortcutHelp: true, display: 'inline' }),
  },
};
