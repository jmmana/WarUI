import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 21, 12);

const all = (h: Harness, selector: string): HTMLElement[] => [
  ...(h.el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];

const open = (h: Harness): void => {
  h.button('Open', () => h.el.show());
};

/** Grid, state, view and small-screen demos (DATE-A16). */
export const a11yViewDemos: Record<string, Feature> = {
  'DATE-A16-F04': {
    title: 'Grid structure and weekday headers',
    behaviour:
      'The calendar is a role="grid": a column header per weekday with its full name, a row per week and, with week numbers, a row header.',
    props: { now },
    controls: [
      {
        name: 'weekStartsOn',
        label: 'First day of week (0 = Sunday)',
        type: 'number',
        default: 1,
        min: 0,
        max: 6,
      },
      {
        name: 'showWeekNumbers',
        label: 'Week numbers',
        type: 'checkbox',
        default: false,
      },
    ],
    setup: (h) =>
      h.button('read headers', () => {
        h.log(
          all(h, '[role=columnheader], [role=rowheader]')
            .map((cell) => cell.getAttribute('aria-label') ?? cell.textContent)
            .join(', '),
        );
      }),
  },
  'DATE-A16-F08': {
    title: 'Disabled and unavailable dates',
    behaviour:
      'Disabled days are struck through and carry aria-disabled. With "focusable" the arrows reach them, days before min included, and the reason is their description; "skip" passes over them.',
    props: { disabledDates: ['2024-03-08'], min: '2024-03-04', now },
    controls: [
      {
        name: 'disabledFocusPolicy',
        label: 'Arrows on disabled days',
        type: 'select',
        default: 'focusable',
        options: [
          { value: 'focusable', label: 'reach them' },
          { value: 'skip', label: 'skip them' },
        ],
      },
    ],
  },
  'DATE-A16-F09': {
    title: 'Initial focus on open',
    behaviour:
      'Open it: focus goes to the selected day, else today, else the first day that can be picked.',
    props: {
      display: 'popup',
      modalPopup: true,
      defaultValue: undefined,
      now,
    },
    controls: [
      {
        name: 'defaultValue',
        label: 'Value',
        type: 'select',
        default: '',
        options: [
          { value: '', label: 'none' },
          { value: '2024-03-15', label: '15 March 2024' },
        ],
      },
    ],
    setup: (h) => {
      h.button('disable today', () => {
        h.el.disabledDates = h.el.disabledDates?.length ? [] : ['2024-03-21'];
      });
      open(h);
    },
  },
  'DATE-A16-F10': {
    title: 'Focus trapping within the modal calendar',
    behaviour:
      'With modalPopup, Tab and Shift+Tab stay in the popup and the page behind it is inert. Escape leaves.',
    props: { display: 'popup', now },
    controls: [
      {
        name: 'modalPopup',
        label: 'Modal',
        type: 'checkbox',
        default: true,
      },
      {
        name: 'showFooter',
        label: 'Footer',
        type: 'checkbox',
        default: true,
      },
    ],
    setup: (h) => {
      h.el.shadowRoot?.addEventListener('focusin', (event) => {
        const at = event.target as HTMLElement;
        h.log(
          `focus: ${at.getAttribute('aria-label') ?? at.textContent.trim()}`,
        );
      });
      open(h);
    },
  },
  'DATE-A16-F16': {
    title: 'Non-colour state indication and high contrast',
    behaviour:
      'Selected days are bold, today has a ring, disabled days are struck through and the middle of a range is underlined. highContrast adds outlines.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
      disabledWeekdays: [0],
      now,
    },
    controls: [
      {
        name: 'highContrast',
        label: 'High contrast',
        type: 'checkbox',
        default: false,
      },
    ],
    setup: (h) =>
      h.button('grayscale', () => {
        h.el.style.filter = h.el.style.filter ? '' : 'grayscale(1)';
      }),
  },
  'DATE-A16-F17': {
    title: 'Forced-colors mode support',
    behaviour:
      'Turn on a contrast theme of the system, or emulate forced colors in the browser tools: selected days use Highlight, disabled days GrayText, ranges and focus keep an outline. highContrast adds shape cues on top.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
      disabledWeekdays: [0],
      now,
    },
    controls: [
      {
        name: 'highContrast',
        label: 'High contrast',
        type: 'checkbox',
        default: true,
      },
    ],
    setup: (h) =>
      h.button('which colors', () => {
        h.log(
          `forced-colors: ${matchMedia('(forced-colors: active)').matches ? 'active' : 'none'}. Selected Highlight/HighlightText, disabled GrayText.`,
        );
      }),
  },
  'DATE-A16-F20': {
    title: 'Accessible month and year views',
    behaviour:
      'Month and year views are grids with rows. Arrows move, Enter goes one view down, and with type-to-jump digits go to a year.',
    props: { typeToJump: true, now },
    controls: [
      {
        name: 'startView',
        label: 'Open on',
        type: 'select',
        default: 'year',
        options: [
          { value: 'day', label: 'days' },
          { value: 'month', label: 'months' },
          { value: 'year', label: 'years' },
        ],
      },
    ],
  },
  'DATE-A16-F21': {
    title: 'Target size and dragging alternatives',
    behaviour:
      'Every target is at least 24 by 24 pixels. Two clicks pick a range with or without dragging; Escape or a release outside cancels a drag.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      now,
    },
    controls: [
      {
        name: 'density',
        label: 'Density',
        type: 'select',
        default: 'comfortable',
        options: [
          { value: 'compact', label: 'compact' },
          { value: 'comfortable', label: 'comfortable' },
        ],
      },
      {
        name: 'dragSelect',
        label: 'Drag to select',
        type: 'checkbox',
        default: false,
      },
    ],
    setup: (h) =>
      h.button('smallest target', () => {
        const sizes = all(h, 'button')
          .map((button) => button.getBoundingClientRect())
          .filter((box) => box.width > 0)
          .map((box) => Math.round(Math.min(box.width, box.height)));
        h.log(`smallest side: ${sizes.length ? Math.min(...sizes) : 0}px`);
      }),
  },
  'DATE-A16-F22': {
    title: 'Inline calendar is not a dialog',
    behaviour:
      'The inline calendar is a named group with a grid: no dialog role and no focus trap, so Tab leaves it.',
    props: { label: 'Appointment', now },
    controls: [
      {
        name: 'label',
        label: 'Region label',
        type: 'text',
        default: 'Appointment',
      },
    ],
    setup: (h) =>
      h.button('read roles', () => {
        for (const part of all(h, '[role=group], [role=dialog], [role=grid]'))
          h.log(
            `${part.getAttribute('role')}: ${part.getAttribute('aria-label') ?? ''}`,
          );
      }),
  },
  'DATE-A16-F26': {
    title: 'Zoom, reflow and text spacing resilience',
    behaviour:
      'Below the breakpoint the popup is a full-screen dialog that keeps the focus trap and gives focus back.',
    props: {
      display: 'popup',
      mobilePresentation: 'fullscreen',
      now,
    },
    controls: [
      {
        name: 'mobileBreakpoint',
        label: 'Full screen below (px)',
        type: 'number',
        default: 99999,
        min: 0,
      },
    ],
    setup: (h) => {
      open(h);
      h.button('wider text spacing', () => {
        h.el.style.letterSpacing = '0.12em';
        h.el.style.wordSpacing = '0.16em';
        h.el.style.lineHeight = '1.5';
      });
    },
  },
  'DATE-A16-F27': {
    title: 'Mobile screen reader and touch behaviour',
    behaviour:
      'On a phone, open this page with VoiceOver or TalkBack. Expected: swipe goes header, weekdays, days row by row; double tap picks; disabled days are dimmed; the escape or back gesture closes and returns focus.',
    props: { display: 'popup', closeOnSelect: true, modalPopup: true, now },
    controls: [
      {
        name: 'mobileBreakpoint',
        label: 'Sheet below (px)',
        type: 'number',
        default: 99999,
        min: 0,
      },
    ],
    setup: open,
  },
};
