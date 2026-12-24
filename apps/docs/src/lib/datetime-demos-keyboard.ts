import { check } from './datetime-example.js';
import type { Feature } from './datetime-feature.js';

const grid = 'Focus a day (Tab into the grid). ';

export const keyboardDemos: Record<string, Feature> = {
  'DATE-A15-F02': {
    title: 'Roving tabindex',
    behaviour:
      'Tab enters the grid once: exactly one day is in the tab order. The focus() button puts the focus on that day.',
    props: { showInput: false },
    setup: (h) => {
      h.button('focus()', () => h.el.focus());
    },
    script: 'picker.focus();',
  },
  'DATE-A15-F04': {
    title: 'Escape closes and restores focus',
    behaviour:
      'Open the calendar and press Escape: it closes, war-open-change says reason "escape" and the focus returns. With keyboardPattern="apg", set here, the page around does not receive that Escape; a second one does.',
    props: { display: 'popup', keyboardPattern: 'apg' },
    setup: (h) => {
      h.el.addEventListener('war-open-change', (event) => {
        const { open, reason } = (event as CustomEvent).detail;
        h.log(`open: ${open}, reason: ${reason ?? 'none'}`);
      });
      h.el.parentElement?.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') h.log('the page got Escape');
      });
    },
  },
  'DATE-A15-F05': {
    title: 'Opening from the keyboard with initial focus',
    behaviour:
      'Press Alt+ArrowDown in the input: the popup opens with focus on the selected day. Alt+ArrowUp closes it. war-open-change says reason "keyboard".',
    props: { display: 'popup' },
    setup: (h) => {
      h.el.addEventListener('war-open-change', (event) => {
        const { open, reason } = (event as CustomEvent).detail;
        h.log(`open: ${open}, reason: ${reason ?? 'none'}`);
      });
    },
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
    behaviour: `${grid}Focus stops at the minimum and maximum. With disabledFocusPolicy="skip", set here, the keys pass over blocked days; with "focusable" they rest on them and announce "Unavailable".`,
    props: {
      disabledFocusPolicy: 'skip',
      announce: true,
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
      'Type digits to fill a segment, move with Left and Right, jump to the first or last segment with Home and End, erase with Backspace.',
    props: { inputMode: 'segments' },
  },
  'DATE-A15-F15': {
    title: 'Segment wrap, carry or clamp',
    behaviour:
      'At its limit a segment wraps (December gives January), carries into the next unit or stays (clamp, set here). Shift with an arrow adds 10 years. A month or year step keeps the day valid: 31 January gives the last day of February.',
    props: {
      inputMode: 'segments',
      segmentOverflow: 'clamp',
      segmentLargeStep: { year: 10, month: 3, day: 7 },
      defaultValue: '2024-12-15',
    },
  },
  'DATE-A15-F16': {
    title: 'Month view keyboard grid',
    behaviour: `${grid}Arrows move by month, Enter drills into the days. With keyboardPattern="apg", set here, Ctrl+ArrowUp steps up a view and Escape steps back down.`,
    props: { startView: 'month', keyboardPattern: 'apg' },
  },
  'DATE-A15-F17': {
    title: 'Type to jump to a month or year',
    behaviour: `${grid}Type "jul" to jump to July, or 2030 for that year. A repeated letter goes through the months that start with it, accents do not matter and Escape forgets what was typed.`,
    props: { typeToJump: true, typeAheadTimeout: 900 },
  },
  'DATE-A15-F18': {
    title: 'Today and Clear shortcuts',
    behaviour: `${grid}Press T to move to today and Delete to clear. keyboardPattern="apg", set here, makes T move the focus only; without it T selects today.`,
    props: { keyboardPattern: 'apg', now: () => Date.UTC(2024, 2, 21, 12) },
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
      'Press ? on a day, or open "Keyboard shortcuts" under the calendar; getShortcuts() returns the same list.',
    props: { shortcutHelp: true },
  },
  'DATE-A15-F22': {
    title: 'Range selection by keyboard',
    behaviour: `${grid}Enter, ArrowDown, Enter selects eight days. war-range-start reports the first Enter, and until the second one the focus stops at 14 days.`,
    setup: (h) => {
      h.el.addEventListener('war-range-start', (event) => {
        h.log(`range start: ${(event as CustomEvent).detail.start}`);
      });
    },
    props: {
      selection: 'range',
      maxRangeDays: 14,
      defaultValue: undefined,
      viewDate: 1710460800000,
    },
  },
  'DATE-A15-F23': {
    title: 'Announcements while navigating',
    behaviour: `${grid}With keyboardPattern="apg", set here, a polite live region says the new month after a move that changes it, not every day. Without it each move writes the full date.`,
    props: { announce: true, keyboardPattern: 'apg' },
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
