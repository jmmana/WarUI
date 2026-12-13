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
      h.log(`${prop} = ${String(value)}`);
    });
};

export const timeDemos10: Record<string, Feature> = {
  'TIME-A07-F02': {
    title: 'Segmented input exposed as spinbuttons',
    behaviour:
      'Each segment is a spinbutton whose spoken value reads "10 hours" or "30 minutes".',
    props: time({
      inputMode: 'segments',
      showSeconds: false,
      display: 'inline',
    }),
  },
  'TIME-A07-F05': {
    title: 'Listbox popup with active-descendant navigation',
    behaviour:
      'The popup is a listbox; focus stays in the field and the arrow keys move the active option.',
    props: time({
      display: 'popup',
      popupType: 'listbox',
      timeView: 'list',
      listInterval: 30,
      minTime: '09:00',
      maxTime: '17:00',
    }),
    setup: (h) => log(h, 'open-change'),
  },
  'TIME-A07-F06': {
    title: 'Dialog popup pattern for rich time panels',
    behaviour:
      'The popup is a named modal dialog with OK and Cancel actions.',
    props: time({
      display: 'popup',
      popupType: 'dialog',
      dialogLabel: 'Choose a time',
      modalPopup: true,
      commitMode: 'confirm',
      timeView: 'clock',
    }),
    setup: (h) => log(h, 'open-change', 'accept', 'cancel'),
  },
  'TIME-A07-F08': {
    title: 'Keyboard-operable clock face',
    behaviour:
      'Focus the clock and use the arrow keys; one press moves by clockStep.',
    props: time({
      display: 'inline',
      timeView: 'clock',
      clockStep: 5,
      clockView: 'hour',
      autoSwitchView: true,
    }),
    setup: (h) => {
      log(h, 'clock-view-change');
      options(h, 'clockView', ['hour', 'minute']);
    },
  },
  'TIME-A07-F09': {
    title: 'Screen-reader-friendly clock face alternative',
    behaviour:
      'The dial is hidden from assistive technology; one labelled control replaces it and a toggle swaps in text inputs.',
    props: time({
      display: 'inline',
      timeView: 'clock',
      clockAccessibleMode: 'slider',
      showInputModeToggle: true,
      clockAriaLabel: 'Meeting time',
    }),
    setup: (h) => log(h, 'input-mode-change'),
  },
  'TIME-A07-F14': {
    title: 'Visible focus indicators and focus not obscured',
    behaviour:
      'A thick focus ring is always visible and options scroll clear of the list edge.',
    props: time({
      display: 'popup',
      timeView: 'list',
      focusRingWidth: 3,
      focusRingOffset: 2,
      popupCollision: 'flip',
      scrollPadding: 24,
    }),
  },
  'TIME-A07-F15': {
    title: 'Forced-colors and high-contrast mode support',
    behaviour:
      'The high-contrast theme uses borders and system colours instead of fills.',
    props: time({
      display: 'inline',
      highContrastTheme: true,
      forcedColorsAdjust: 'auto',
    }),
    setup: (h) => options(h, 'forcedColorsAdjust', ['auto', 'none']),
  },
  'TIME-A07-F16': {
    title: 'Contrast compliance and non-color state indicators',
    behaviour:
      'Selection shows a check mark and the current time a diamond, not colour alone.',
    props: time({
      display: 'inline',
      timeView: 'list',
      listInterval: 30,
      stateIndicators: true,
      showCurrentTimeMarker: true,
    }),
  },
  'TIME-A07-F18': {
    title: 'Adequate touch target sizes and spacing',
    behaviour:
      'Touch density and targetSize make every control at least 44px.',
    props: time({
      display: 'inline',
      timeView: 'clock',
      density: 'touch',
      targetSize: 44,
      dialHitRadius: 9,
    }),
    setup: (h) => options(h, 'targetSize', [24, 44, 48]),
  },
  'TIME-A07-F19': {
    title: 'Dragging alternatives and pointer cancellation',
    behaviour:
      'Steppers replace dragging; releasing outside the dial cancels and restores the value.',
    props: time({
      display: 'inline',
      timeView: 'clock',
      showSteppers: true,
      pointerCommit: 'pointerup',
      pointerCancel: true,
    }),
    setup: (h) => options(h, 'pointerCommit', ['pointerup', 'click']),
  },
  'TIME-A07-F20': {
    title: 'Reflow, zoom and text-spacing resilience',
    behaviour:
      'The popup becomes a full-width sheet under the breakpoint, or when forced.',
    props: time({
      display: 'popup',
      popupLayout: 'auto',
      responsiveBreakpoint: 480,
    }),
    setup: (h) => options(h, 'popupLayout', ['auto', 'anchored', 'sheet']),
  },
};
