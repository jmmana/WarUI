import { check } from './datetime-example.js';
import type { Feature } from './datetime-feature.js';

const sheet = (extra: Record<string, unknown> = {}) => ({
  display: 'popup',
  variant: 'mobile',
  ...extra,
});

export const mobileDemos: Record<string, Feature> = {
  'DATE-A17-F01': {
    title: 'Touch-friendly target sizes',
    behaviour: 'Mobile cells and buttons are at least 44px.',
    props: { variant: 'mobile' },
  },
  'DATE-A17-F02': {
    title: 'Coarse pointer adaptation',
    behaviour: 'Touch screens get data-pointer="coarse" and bigger targets.',
    setup: ({ el, button }) => {
      button('Simulate touch', () => {
        el.setAttribute('data-pointer', 'coarse');
      });
    },
  },
  'DATE-A17-F03': {
    title: 'Responsive desktop and mobile switch',
    behaviour: 'Below the breakpoint the popup becomes a sheet.',
    props: { display: 'popup', mobileQuery: '(max-width: 639px)' },
    setup: ({ el, button }) => {
      button('Force mobile', () => {
        el.variant = 'mobile';
      });
    },
  },
  'DATE-A17-F04': {
    title: 'Bottom-sheet presentation',
    behaviour: 'Open the calendar: it rises from the bottom.',
    props: sheet(),
  },
  'DATE-A17-F05': {
    title: 'Full-screen modal presentation',
    behaviour: 'The calendar covers the screen.',
    props: sheet({ mobilePresentation: 'fullscreen', swipeDismiss: true }),
  },
  'DATE-A17-F06': {
    title: 'Swipe navigation between months',
    behaviour: 'Swipe left or right on the grid with a finger or pen.',
    props: { swipeNavigation: true },
  },
  'DATE-A17-F07': {
    title: 'Vertical continuous month scroll',
    behaviour:
      'Open the calendar and scroll through the months from June 2023 to December 2024. Only the months in view and one buffer month on each side are in the page. Names used elsewhere map to: mobileNavigation "vertical-scroll" is scrollMode, scrollMonthsBuffer is overscanMonths, scrollToDate() is scrollToMonth() with a day, smooth is scrollBehavior.',
    props: sheet({
      mobilePresentation: 'fullscreen',
      scrollMode: true,
      virtualize: true,
      overscanMonths: 1,
      scrollBehavior: 'smooth',
      stickyMonthHeaders: true,
      min: '2023-06-01',
      max: '2024-12-31',
    }),
    controls: [
      check('scrollMode', 'Vertical scroll (off: swipe)', true),
      check('stickyMonthHeaders', 'stickyMonthHeaders', true),
    ],
    setup: ({ el, button }) => {
      button('Jump to November 2024', () => {
        el.show();
        el.scrollToMonth('2024-11-01');
      });
    },
  },
  'DATE-A17-F08': {
    title: 'Swipe-to-dismiss sheet',
    behaviour: 'Drag the handle down, or press it, to close.',
    props: sheet({ swipeDismiss: true }),
  },
  'DATE-A17-F09': {
    title: 'Wheel-style scrolling picker',
    behaviour: 'Scroll the columns and tap a row.',
    props: { pickerStyle: 'wheel' },
  },
  'DATE-A17-F10': {
    title: 'Wheel momentum, snap and loop',
    behaviour: 'Native momentum with snapping; month and day repeat.',
    props: { pickerStyle: 'wheel', wheelLoop: true },
  },
  'DATE-A17-F11': {
    title: 'Locale-aware wheel column order',
    behaviour: 'Day, month, year in Spain; month first in the US.',
    props: { pickerStyle: 'wheel', locale: 'es-ES' },
    setup: ({ el, button }) => {
      button('United States', () => {
        el.locale = 'en-US';
      });
    },
  },
  'DATE-A17-F12': {
    title: 'Picker-only mode without on-screen keyboard',
    behaviour: 'Tapping the field opens the calendar; no keyboard.',
    props: sheet({ pickerOnly: true }),
  },
  'DATE-A17-F13': {
    title: 'Keyboard-aware typing on mobile',
    behaviour: 'The numeric keypad and a Done key are requested.',
    props: sheet({ inputModeHint: 'numeric', enterKeyHint: 'done' }),
  },
  'DATE-A17-F14': {
    title: 'Native input fallback',
    behaviour: 'The platform date input replaces the calendar.',
    props: sheet({ useNativeOnMobile: true }),
  },
  'DATE-A17-F15': {
    title: 'Automatic native fallback policy',
    behaviour:
      'On touch devices the native input is used unless rules need ours.',
    props: sheet({ nativeFallback: 'auto' }),
  },
  'DATE-A17-F16': {
    title: 'Orientation change handling',
    behaviour: 'Rotate a phone: the sheet scrolls within the short height.',
    props: sheet(),
  },
  'DATE-A17-F17': {
    title: 'Safe-area insets',
    behaviour: 'The sheet pads around notches and the home bar.',
    props: sheet(),
  },
  'DATE-A17-F18': {
    title: 'Mobile action bar with deferred commit',
    behaviour: 'Nothing changes until OK; Cancel discards.',
    props: sheet({ commitMode: 'confirm' }),
  },
  'DATE-A17-F19': {
    title: 'Back button closes the picker',
    behaviour: 'Open it and press Back: only the picker closes.',
    props: sheet({ backButtonCloses: true }),
  },
  'DATE-A17-F20': {
    title: 'Scroll lock and focus trap',
    behaviour: 'The page cannot scroll or take focus behind the sheet.',
    props: sheet(),
  },
  'DATE-A17-F21': {
    title: 'Touch range selection with drag',
    behaviour: 'Press on a day, drag to another and release.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      viewDate: 1710460800000,
      dragSelect: true,
    },
  },
  'DATE-A17-F22': {
    title: 'Gesture conflicts managed with touch-action',
    behaviour: 'Vertical scrolling stays with the page; swipes page months.',
    props: { swipeNavigation: true },
  },
  'DATE-A17-F23': {
    title: 'No focus zoom, user zoom preserved',
    behaviour: 'The mobile input is at least 16px, so iOS does not zoom.',
    props: sheet({ size: 'sm' }),
  },
  'DATE-A17-F24': {
    title: 'Reduced motion for mobile transitions',
    behaviour: 'Reduced-motion users get no sheet animation.',
    props: sheet({ noAnimation: true }),
  },
  'DATE-A17-F25': {
    title: 'Tap the header for a year and month wheel',
    behaviour: 'Tap the title to spin, tap again for the grid.',
    props: { headerWheel: true },
  },
  'DATE-A17-F26': {
    title: 'Configuration overrides per layout',
    behaviour: 'Week numbers are dropped only in the mobile layout.',
    props: {
      showWeekNumbers: true,
      mobileOverrides: { showWeekNumbers: false },
    },
    setup: ({ el, button }) => {
      button('Mobile', () => {
        el.variant = 'mobile';
      });
      button('Desktop', () => {
        el.variant = 'desktop';
      });
    },
  },
};
