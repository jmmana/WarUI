import { check } from './datetime-example.js';
import type { Feature } from './datetime-feature.js';

const grid = 'Focus a day (Tab into the grid). ';

export const keyboardDemos: Record<string, Feature> = {
  'DATE-A15-F05': {
    title: 'Opening from the keyboard with initial focus',
    behaviour:
      'Press Alt+ArrowDown in the input: the popup opens with focus on the selected day.',
    props: { display: 'popup' },
  },
  'DATE-A15-F06': {
    title: 'PageUp and PageDown move by month',
    behaviour: `${grid}PageDown goes to April 15, PageUp back.`,
  },
  'DATE-A15-F07': {
    title: 'Shift+PageUp and Shift+PageDown move by year',
    behaviour: `${grid}Shift+PageDown goes to March 2025.`,
  },
  'DATE-A15-F08': {
    title: 'Home and End follow the locale week',
    behaviour: `${grid}In this German calendar Home goes to Monday and End to Sunday.`,
    props: { locale: 'de-DE' },
  },
  'DATE-A15-F09': {
    title: 'Ctrl+Home and Ctrl+End go to the month edges',
    behaviour: `${grid}Ctrl+Home (Cmd on a Mac) goes to the 1st, Ctrl+End to the 31st.`,
  },
  'DATE-A15-F10': {
    title: 'Navigation around disabled dates and bounds',
    behaviour: `${grid}Focus stops at the minimum and maximum, and can rest on blocked days.`,
    props: {
      min: '2024-03-10',
      max: '2024-03-20',
      disabledDates: ['2024-03-16'],
    },
  },
  'DATE-A15-F11': {
    title: 'Tab order and focus containment',
    behaviour:
      'Open the calendar. Tab goes previous, month title, next, the grid, then Today and Clear. With modalPopup on, Tab wraps at both ends; off, Tab past the last button closes the popup with reason "blur" and keeps the value.',
    props: {
      display: 'popup',
      modalPopup: false,
      showTodayButton: true,
      showClearButton: true,
    },
    controls: [
      check('modalPopup', 'popupModal', false),
      check('showTodayButton', 'showFooter: Today', true),
      check('showClearButton', 'showFooter: Clear', true),
    ],
    setup: (h) => {
      h.el.addEventListener('war-before-close', (event) => {
        h.log(`close reason: ${(event as CustomEvent).detail.reason}`);
      });
    },
  },
  'DATE-A15-F12': {
    title: 'Right-to-left arrow mirroring',
    behaviour: `${grid}In Arabic, ArrowRight moves to the previous day.`,
    props: { locale: 'ar-EG', dir: 'rtl' },
  },
  'DATE-A15-F13': {
    title: 'Up and Down increment the focused segment',
    behaviour: 'Focus the month segment and press ArrowUp: it becomes April.',
    props: { inputMode: 'segments' },
  },
  'DATE-A15-F14': {
    title: 'Segment navigation, digit entry and clearing',
    behaviour:
      'Type digits to fill a segment, move with Left and Right, erase with Backspace.',
    props: { inputMode: 'segments' },
  },
  'DATE-A15-F15': {
    title: 'Segment wrap, carry or clamp',
    behaviour:
      'At its limit a segment wraps (December gives January), carries into the next unit or stays (clamp, set here). Shift with an arrow adds 10 years.',
    props: {
      inputMode: 'segments',
      segmentOverflow: 'clamp',
      segmentLargeStep: { year: 10, month: 3, day: 7 },
      defaultValue: '2024-12-15',
    },
  },
  'DATE-A15-F16': {
    title: 'Month view keyboard grid',
    behaviour: `${grid}Arrows move by month, Enter drills into the days.`,
    props: { startView: 'month' },
  },
  'DATE-A15-F17': {
    title: 'Type to jump to a month or year',
    behaviour: `${grid}Type "jul" to jump to July, or 2030 for that year.`,
    props: { typeToJump: true },
  },
  'DATE-A15-F18': {
    title: 'Today and Clear shortcuts',
    behaviour: `${grid}Press T to choose today and Delete to clear.`,
    props: { now: () => Date.UTC(2024, 2, 21, 12) },
  },
  'DATE-A15-F19': {
    title: 'Configurable keymap',
    behaviour: `${grid}h, j, k and l move like Vim.`,
    props: {
      keyBindings: {
        previousDay: ['h'],
        nextWeek: ['j'],
        previousWeek: ['k'],
        nextDay: ['l'],
      },
    },
  },
  'DATE-A15-F20': {
    title: 'Keymap conflict detection',
    behaviour:
      'validateKeyBindings() lists duplicate, reserved, essential-removed and malformed bindings; the first command in catalogue order keeps a duplicated key.',
    props: { keyBindings: { today: ['Enter'], clear: ['Tab'], nextDay: [] } },
    setup: (h) => {
      h.button('Check bindings', () =>
        h.log(JSON.stringify(h.el.validateKeyBindings())),
      );
    },
    script: 'picker.validateKeyBindings();',
  },
  'DATE-A15-F21': {
    title: 'Shortcut reference',
    behaviour:
      'Open "Keyboard shortcuts" under the calendar; getShortcuts() returns the same list.',
    props: { shortcutHelp: true },
  },
  'DATE-A15-F22': {
    title: 'Range selection by keyboard',
    behaviour: `${grid}Enter, ArrowDown, Enter selects eight days.`,
    props: {
      selection: 'range',
      defaultValue: undefined,
      viewDate: 1710460800000,
    },
  },
  'DATE-A15-F23': {
    title: 'Announcements while navigating',
    behaviour: `${grid}Each move writes the full date to a polite live region.`,
    props: { announce: true },
  },
  'DATE-A15-F24': {
    title: 'Cancelable keyboard command events',
    behaviour: `${grid}onKeyCommand cancels month paging forward, so PageDown does nothing, and sends a Saturday to Monday.`,
    setup: (h) => {
      h.el.onKeyCommand = (event) => {
        h.log(`${event.command}: ${event.fromDate} to ${event.toDate}`);
        if (event.command === 'nextMonth') event.preventDefault();
        const day = new Date(`${event.toDate}T12:00:00Z`);
        if (day.getUTCDay() !== 6) return;
        day.setUTCDate(day.getUTCDate() + 2);
        event.setTarget(day.toISOString().slice(0, 10));
      };
    },
    script:
      "picker.onKeyCommand = (e) => e.command === 'nextMonth' && e.preventDefault();",
  },
  'DATE-A15-F25': {
    title: 'Inline calendar keyboard model',
    behaviour:
      'The always-visible calendar is one tab stop and Escape does not hide it.',
  },
  'DATE-A15-F26': {
    title: 'Modifiers, IME and layout safety',
    behaviour: `${grid}Keys pressed during IME composition and unbound modifier chords are ignored.`,
  },
};
