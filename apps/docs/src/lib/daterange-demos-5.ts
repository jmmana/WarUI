import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const picked = { start: '2024-03-11', end: '2024-03-14' };
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});
const form: Feature['setup'] = (h) => void inForm(h);
const watch = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const openButton = (h: Harness) => {
  h.button('Open', () => h.el.show());
};
const choose = (
  title: string,
  behaviour: string,
  property: string,
  values: string[],
): Feature => ({
  title,
  behaviour,
  props: range({ defaultRangeValue: picked }),
  setup: ({ el, button }) => {
    for (const value of values)
      button(value, () => {
        Object.assign(el, { [property]: value });
      });
  },
});
const token =
  (name: string, value: string) =>
  ({ el }: { el: HTMLElement }) => {
    el.style.setProperty(name, value);
  };
const sheet = (extra: Record<string, unknown> = {}) =>
  range({ display: 'popup', variant: 'mobile', ...extra });

export const rangeDemos5: Record<string, Feature> = {
  // ---- A18 theming -------------------------------------------------------
  'DATE-A18-F01': {
    title: 'Default Theme Driven by CSS Custom Properties',
    behaviour: 'Tokens change the cell size and corner radius.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-cell-size', '2.75rem');
      el.style.setProperty('--war-dtp-radius', '50%');
    },
  },
  'DATE-A18-F02': {
    title: 'Scoped Token Overrides',
    behaviour: 'Only this picker gets the large radius.',
    props: range({ defaultRangeValue: picked }),
    setup: token('--war-dtp-radius', '1rem'),
  },
  'DATE-A18-F03': choose(
    'Light and Dark Themes',
    'Switch the colour scheme.',
    'colorScheme',
    ['light', 'dark'],
  ),
  'DATE-A18-F04': {
    title: 'Automatic System Color Scheme',
    behaviour: 'The picker follows the operating system setting.',
    props: range({ colorScheme: 'auto', defaultRangeValue: picked }),
  },
  'DATE-A18-F05': {
    title: 'High-Contrast Theme and Forced-Colors Support',
    behaviour:
      'In forced colours the selection uses Highlight; try emulation in dev tools.',
    props: range({ colorScheme: 'auto', defaultRangeValue: picked }),
  },
  'DATE-A18-F06': choose('Size Variants', 'Scale the whole control.', 'size', [
    'sm',
    'md',
    'lg',
  ]),
  'DATE-A18-F07': choose(
    'Density Variants',
    'Tighten or loosen the day cells.',
    'density',
    ['compact', 'comfortable'],
  ),
  'DATE-A18-F08': {
    title: 'Range Highlight Tokens',
    behaviour: 'The accent colours the range; the text on it stays readable.',
    props: range({ accent: '#ffd400', defaultRangeValue: picked }),
    setup: ({ el, button }) => {
      button('Navy', () => {
        el.accent = '#102a6b';
      });
    },
  },
  'DATE-A18-F10': {
    title: 'Part-Based Styling Hooks',
    behaviour: 'Page CSS styles ::part(title) and ::part(day).',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el, doc }) => {
      el.classList.add('parts-demo');
      const sheetStyle = doc.createElement('style');
      sheetStyle.textContent =
        '.parts-demo::part(title) { text-transform: uppercase; }';
      el.before(sheetStyle);
    },
  },
  'DATE-A18-F11': {
    title: 'State Data Attributes',
    behaviour: 'data-empty appears on the host after Clear.',
    props: range({ showClearButton: true, defaultRangeValue: picked }),
  },
  'DATE-A18-F12': {
    title: 'Class-Name Overrides per Part',
    behaviour: 'The title gains an extra class and part name.',
    props: range({ classNames: { title: 'brand-title' } }),
  },
  'DATE-A18-F13': {
    title: 'Unstyled / Headless Mode',
    behaviour: 'Component styles are removed; behaviour stays.',
    props: range({ unstyled: true, defaultRangeValue: picked }),
    setup: ({ el, button }) => {
      button('Toggle styles', () => {
        el.unstyled = !el.unstyled;
      });
    },
  },
  'DATE-A18-F17': {
    title: 'RTL-Aware Styling with Logical Properties',
    behaviour: 'Logical properties mirror the range ends.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A18-F18': {
    title: 'Typography Tokens and Font Inheritance',
    behaviour: 'The calendar uses a serif face.',
    props: range({ defaultRangeValue: picked }),
    setup: token('--war-dtp-font-family', 'Georgia, serif'),
  },
  'DATE-A18-F19': {
    title: 'Motion Tokens and Reduced Motion',
    behaviour: 'The panel enters slowly; noAnimation makes it instant.',
    props: range({ display: 'popup' }),
    setup: (h) => {
      h.el.style.setProperty('--war-dtp-motion', '600ms');
      h.el.style.setProperty('--war-dtp-motion-offset', '24px');
      openButton(h);
      h.button('Toggle noAnimation', () => {
        h.el.noAnimation = !h.el.noAnimation;
      });
    },
  },
  'DATE-A18-F20': {
    title: 'Focus Ring Tokens',
    behaviour: 'Tab into the grid to see a thick ring with an offset.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-focus-width', '4px');
      el.style.setProperty('--war-dtp-focus-offset', '2px');
    },
  },
  'DATE-A18-F21': {
    title: 'Overlay Surface Tokens: Elevation, Radius, Layering',
    behaviour: 'Open the picker: a deeper shadow and its own z-index.',
    props: range({ display: 'popup' }),
    setup: (h) => {
      h.el.style.setProperty('--war-dtp-elevation', '0 12px 32px GrayText');
      h.el.style.setProperty('--war-dtp-z', '5000');
      openButton(h);
    },
  },
  'DATE-A18-F24': {
    title: 'Token Tiers and Custom Brand Theme Authoring',
    behaviour: 'Read every theme token and its value.',
    props: range(),
    setup: ({ el, button, log }) => {
      el.style.setProperty('--war-dtp-radius', '8px');
      button('List tokens', () => {
        const tokens = el.getThemeTokens();
        log(
          `${Object.keys(tokens).length} tokens, radius ${tokens['--war-dtp-radius']}`,
        );
      });
    },
  },

  // ---- A19 mobile and touch ---------------------------------------------
  'DATE-A19-F01': {
    title: 'Breakpoint-Driven Presentation Switching',
    behaviour: 'Below the breakpoint the popup becomes a sheet.',
    props: range({ display: 'popup', mobileQuery: '(max-width: 639px)' }),
    setup: ({ el, button }) => {
      button('Force mobile', () => {
        el.variant = 'mobile';
      });
      button('Force desktop', () => {
        el.variant = 'desktop';
      });
    },
  },
  'DATE-A19-F02': {
    title: 'Custom Breakpoint Configuration',
    behaviour: 'The mobile layout starts below the width you set (480px here).',
    props: range({ display: 'popup', mobileBreakpoint: 480 }),
    setup: ({ el, log }) =>
      log(`mobileBreakpoint = ${String(el.mobileBreakpoint)}`),
  },
  'DATE-A19-F04': {
    title: 'Large Touch Targets Density',
    behaviour: 'Mobile cells and buttons are at least 44px.',
    props: range({ variant: 'mobile' }),
  },
  'DATE-A19-F05': {
    title: 'Tap-to-Select Range Flow',
    behaviour: 'Tap a start day, then an end day.',
    props: range({ variant: 'mobile' }),
  },
  'DATE-A19-F06': {
    title: 'Touch Drag Range Selection',
    behaviour: 'Press on a day, drag to another and release.',
    props: range({ dragSelect: true }),
  },
  'DATE-A19-F08': {
    title: 'Swipe Month Navigation',
    behaviour: 'Swipe left or right on the grid with a finger or pen.',
    props: range({ swipeNavigation: true }),
  },
  'DATE-A19-F10': {
    title: 'Bottom-Sheet Mode',
    behaviour: 'Open the calendar: it rises from the bottom.',
    props: sheet(),
    setup: openButton,
  },
  'DATE-A19-F11': {
    title: 'Sheet Snap Points and Drag-to-Dismiss',
    behaviour: 'Drag the handle down, or press it, to close.',
    props: sheet({ swipeDismiss: true }),
    setup: openButton,
  },
  'DATE-A19-F12': {
    title: 'Full-Screen Mobile Modal',
    behaviour: 'The calendar covers the screen.',
    props: sheet({ mobilePresentation: 'fullscreen', swipeDismiss: true }),
    setup: openButton,
  },
  'DATE-A19-F13': {
    title: 'Sticky Action Bar with Safe-Area Insets',
    behaviour: 'Nothing changes until OK; Cancel discards.',
    props: sheet({ commitMode: 'confirm' }),
    setup: openButton,
  },
  'DATE-A19-F14': {
    title: 'Native Input Fallback',
    behaviour: 'The platform date inputs replace the calendar on mobile.',
    props: sheet({ useNativeOnMobile: true }),
    setup: openButton,
  },
  'DATE-A19-F15': {
    title: 'Fallback Capability Detection Strategy',
    behaviour:
      'On touch devices the native input is used unless rules need ours.',
    props: sheet({ nativeFallback: 'auto' }),
    setup: openButton,
  },
  'DATE-A19-F17': {
    title: 'Mobile-Optimised Typed Entry',
    behaviour: 'The numeric keypad and a Done key are requested.',
    props: sheet({ inputModeHint: 'numeric', enterKeyHint: 'done' }),
  },
  'DATE-A19-F18': {
    title: 'Orientation Change Handling',
    behaviour: 'Rotate a phone: the sheet scrolls within the short height.',
    props: sheet(),
    setup: openButton,
  },
  'DATE-A19-F21': {
    title: 'Gesture Conflict Resolution',
    behaviour: 'Vertical scrolling stays with the page; swipes page months.',
    props: range({ swipeNavigation: true, dragSelect: true }),
  },
  'DATE-A19-F22': {
    title: 'Hardware Back Button Closes the Picker',
    behaviour: 'Open it and press Back: only the picker closes.',
    props: sheet({ backButtonCloses: true }),
    setup: openButton,
  },
  'DATE-A19-F23': {
    title: 'Hybrid Device Pointer Adaptation',
    behaviour: 'Touch screens get data-pointer="coarse" and bigger targets.',
    props: range(),
    setup: ({ el, button }) => {
      button('Simulate touch', () => {
        el.setAttribute('data-pointer', 'coarse');
      });
    },
  },
  'DATE-A19-F24': {
    title: 'Reduced-Motion Gesture Animations',
    behaviour: 'Reduced-motion users get no sheet animation.',
    props: sheet({ noAnimation: true }),
    setup: openButton,
  },

  // ---- A20 forms ---------------------------------------------------------
  'DATE-A20-F01': {
    title: 'Native form submission with name and hidden inputs',
    behaviour: 'Submit sends the range through the real form.',
    props: range({ defaultRangeValue: picked }),
    setup: form,
  },
  'DATE-A20-F02': {
    title: 'Submission value format',
    behaviour: 'A range is submitted as an ISO interval, start/end.',
    props: range({ defaultRangeValue: picked }),
    setup: form,
  },
  'DATE-A20-F03': {
    title: 'Single-field interval serialization',
    behaviour: 'One form field carries both ends as start/end.',
    props: range({ defaultRangeValue: picked }),
    setup: form,
  },
  'DATE-A20-F04': {
    title: 'Labels for the group and each part',
    behaviour:
      'The group has a label and each field its own start and end label.',
    props: range({
      label: 'Stay dates',
      startLabel: 'Check-in',
      endLabel: 'Check-out',
      rangeInputs: true,
      defaultRangeValue: picked,
    }),
  },
  'DATE-A20-F05': {
    title: 'Helper text',
    behaviour:
      'A description sits under the field and is linked for screen readers.',
    props: range({
      label: 'Stay dates',
      description: 'Choose check-in and check-out.',
      defaultRangeValue: picked,
    }),
  },
  'DATE-A20-F06': {
    title: 'Required field and native constraint validation',
    behaviour: 'Empty and required: validity.valueMissing is true.',
    props: range({ required: true }),
    setup: (h) => {
      inForm(h);
      h.button('Inspect validity', () =>
        h.log(`valueMissing=${h.el.validity?.valueMissing}`),
      );
    },
  },
  'DATE-A20-F07': {
    title: 'Error text and range-specific validation messages',
    behaviour:
      'The required error appears only after the first submit attempt.',
    props: range({
      required: true,
      showValidationOn: 'submit',
      errorMessage: 'Choose a date range.',
    }),
    setup: form,
  },
  'DATE-A20-F08': {
    title: 'Disabled state and fieldset inheritance',
    behaviour:
      'Disabling the fieldset disables the picker and drops it from the data.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      const f = inForm(h);
      const set = h.doc.createElement('fieldset');
      h.el.replaceWith(set);
      set.append(h.el);
      h.button('Toggle fieldset', () => {
        set.disabled = !set.disabled;
        f.requestSubmit();
      });
    },
  },
  'DATE-A20-F09': {
    title: 'Read-only state',
    behaviour:
      'The range cannot be changed by the user but is still submitted.',
    props: range({ readonly: true, defaultRangeValue: picked }),
    setup: form,
  },
  'DATE-A20-F10': {
    title: 'Native form reset',
    behaviour: 'Pick another range, press Reset and the original is back.',
    props: range({ defaultRangeValue: picked }),
    setup: form,
  },
  'DATE-A20-F11': {
    title: 'Dirty, touched and pristine state',
    behaviour:
      'A user choice sets picker.dirty; focus leaving sets touched; Reset clears both.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      inForm(h);
      h.button('Show state', () =>
        h.log(`dirty=${String(h.el.dirty)} touched=${String(h.el.touched)}`),
      );
    },
  },
  'DATE-A20-F12': {
    title: 'Form-associated custom element (web component)',
    behaviour:
      'The picker is listed in form.elements with no hidden input of its own.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      const f = inForm(h);
      h.button('Count form elements', () =>
        h.log(`in form.elements: ${[...f.elements].includes(h.el)}`),
      );
    },
  },
  'DATE-A20-F13': {
    title: 'Associating with an external form and multiple pickers',
    behaviour:
      'The picker sits outside the form and joins it with the form attribute.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      const f = inForm(h);
      f.id = 'range-external-form';
      h.el.setAttribute('form', f.id);
      f.before(h.el);
    },
    script:
      '<war-date-time-picker selection="range" form="booking" name="stay">',
  },
  'DATE-A20-F22': {
    title: 'Server-side errors and the error summary pattern',
    behaviour: 'A server message blocks submission until it is cleared.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      inForm(h);
      h.button('Set server error', () =>
        h.el.setCustomValidity('Those dates were just taken.'),
      );
      h.button('Clear error', () => h.el.setCustomValidity(''));
    },
    script: "picker.setCustomValidity('Those dates were just taken.');",
  },

  // ---- A21 events and API -----------------------------------------------
  'DATE-A21-F01': {
    title: 'Typed change event',
    behaviour:
      'Each pick logs range-change with the value and whether it is complete.',
    props: range(),
    setup: (h) => watch(h, 'range-change'),
  },
  'DATE-A21-F02': {
    title: 'Commit event vs change event',
    behaviour:
      'In confirm mode the change fires while editing and the value commits on OK.',
    props: range({ display: 'popup', commitMode: 'confirm' }),
    setup: (h) => {
      watch(h, 'range-change', 'value-change');
      openButton(h);
    },
  },
  'DATE-A21-F03': {
    title: 'Open and close events with reason',
    behaviour: 'Opening and closing both log open-change.',
    props: range({ display: 'popup' }),
    setup: (h) => {
      watch(h, 'open-change');
      openButton(h);
    },
  },
  'DATE-A21-F04': {
    title: 'Month change (view navigation) event',
    behaviour: 'Paging months logs a navigation event.',
    props: range(),
    setup: (h) => watch(h, 'navigation', 'view-change'),
  },
  'DATE-A21-F05': {
    title: 'Day hover and range preview event',
    behaviour: 'Pick a start day, then hover days: each hover is logged.',
    props: range(),
    setup: (h) => {
      h.el.addEventListener('war-day-hover', (e) => {
        const { date } = (e as CustomEvent<{ date: Date }>).detail;
        h.log(`hover ${date.toISOString().slice(0, 10)}`);
      });
    },
  },
  'DATE-A21-F06': {
    title: 'Invalid event with error codes',
    behaviour: 'Typing an unparseable date logs parse-error.',
    props: range({ rangeInputs: true }),
    setup: (h) => watch(h, 'parse-error', 'range-invalid'),
  },
  'DATE-A21-F07': {
    title: 'Preset select event',
    behaviour: 'Choosing a preset logs preset-select with its id and dates.',
    props: range({ presets: ['last:7:day', 'last:30:day'] }),
    setup: (h) => watch(h, 'preset-select'),
  },
  'DATE-A21-F09': {
    title: 'Imperative open, close and toggle',
    behaviour: 'show(), hide() and toggle() change the open property.',
    props: range({ display: 'popup' }),
    setup: (h) => {
      watch(h, 'open-change');
      h.button('show()', () => h.el.show());
      h.button('hide()', () => h.el.hide());
      h.button('toggle()', () => h.el.toggle());
    },
  },
  'DATE-A21-F11': {
    title: 'Imperative clear with clear event',
    behaviour: 'clear() empties the range.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      watch(h, 'range-change');
      h.button('clear()', () => h.log(`cleared: ${String(h.el.clear())}`));
    },
  },
  'DATE-A21-F13': {
    title: 'setRange method with emit control',
    behaviour: 'setRange() writes both ends from code.',
    props: range(),
    setup: (h) => {
      watch(h, 'range-change');
      h.button('setRange(2024-03-04, 2024-03-10)', () =>
        h.log(`ok: ${String(h.el.setRange('2024-03-04', '2024-03-10'))}`),
      );
    },
  },
  'DATE-A21-F15': {
    title: 'Cancellable beforeChange event',
    behaviour:
      'Each attempted pick logs before-selection-change, which a listener may cancel.',
    props: range(),
    setup: (h) => {
      h.el.addEventListener('war-before-selection-change', (e) => {
        h.log(`before ${JSON.stringify((e as CustomEvent).detail)}`);
      });
    },
  },
  'DATE-A21-F16': {
    title: 'Cancellable beforeOpen and beforeClose',
    behaviour:
      'A before-open listener cancels the next open; Allow removes the block.',
    props: range({ display: 'popup' }),
    setup: (h) => {
      let block = true;
      h.el.addEventListener('war-before-open', (e) => {
        h.log(block ? 'before-open cancelled' : 'before-open allowed');
        if (block) e.preventDefault();
      });
      openButton(h);
      h.button('Allow', () => {
        block = false;
      });
    },
  },
};
