import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';
import { directionDemos } from './datepicker-demos-direction.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);
const watch = (h: Harness, names: readonly string[]) => {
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
const direction = (h: Harness) => {
  for (const dir of ['ltr', 'rtl'])
    h.button(`dir = ${dir}`, () => h.el.setAttribute('dir', dir));
};

export const extraDemosB: Record<string, Feature> = {
  ...directionDemos,
  'DATE-A14-F04': {
    title: 'Mirrored navigation arrows',
    behaviour: 'In RTL the previous and next arrows swap sides.',
    props: { display: 'inline', locale: 'ar', now },
    setup: (h) => {
      direction(h);
      watch(h, ['navigation']);
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A14-F07': {
    title: 'Logical popup placement',
    behaviour: 'Start and end placements flip with the direction.',
    props: { display: 'popup', placement: 'bottom-start', now },
    setup: (h) => {
      direction(h);
      options(h, 'placement', ['bottom-start', 'bottom-end']);
      watch(h, ['placement-change']);
    },
  },
  'DATE-A14-F12': {
    title: 'Native digit systems in display and parsing',
    behaviour:
      'Digits are shown in the numbering system and can be typed in it.',
    props: {
      locale: 'ar-EG',
      numberingSystem: 'arab',
      inputMode: 'freeText',
      now,
    },
    setup: (h) => options(h, 'numberingSystem', ['latn', 'arab', 'deva']),
  },
  'DATE-A14-F14': {
    title: 'Logical placement of input adornments',
    behaviour:
      'The trigger and clear buttons sit at the end of the field in both directions.',
    props: { clearable: true, now },
    setup: (h) => direction(h),
  },
  'DATE-A16-F18': {
    title: 'Reduced motion respect',
    behaviour:
      'With the system set to reduce motion nothing moves. noAnimation removes all motion whatever the system says.',
    props: { display: 'popup', popupAnimation: 'slide', now },
    controls: [
      {
        name: 'noAnimation',
        label: 'Always reduce motion (noAnimation)',
        type: 'checkbox',
        default: false,
      },
    ],
    setup: (h) => {
      h.button('Open', () => h.el.show());
      h.button('system setting', () =>
        h.log(
          `prefers-reduced-motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'no preference'}`,
        ),
      );
    },
  },
  'DATE-A21-F07': {
    title: 'Preset-select event',
    behaviour: 'Choosing a preset raises preset-select with the preset id.',
    props: { presets: ['today', 'tomorrow'], now },
    setup: (h) => watch(h, ['preset-select']),
  },
  'DATE-A21-F15': {
    title: 'Cancellable before-change hook',
    behaviour: 'A listener on before-selection-change vetoes weekends.',
    props: {
      display: 'inline',
      selection: 'multiple',
      defaultValue: undefined,
      now,
    },
    setup: (h) => {
      h.el.addEventListener('war-before-selection-change', (e) => {
        const { value } = (e as CustomEvent).detail as { value: string[] };
        if (
          value.some((d) =>
            [0, 6].includes(new Date(`${d}T00:00:00Z`).getUTCDay()),
          )
        ) {
          e.preventDefault();
          h.log('vetoed a weekend');
        }
      });
      watch(h, ['dates-change']);
    },
  },
  'DATE-A03-F02': {
    title: 'Calendar icon trigger button',
    behaviour: 'A button beside the field opens the calendar.',
    props: { display: 'popup', now },
    setup: (h) => watch(h, ['open-change']),
  },
  'DATE-A03-F25': {
    title: 'Responsive presentation',
    behaviour:
      'Below the mobile breakpoint the calendar uses the mobile presentation.',
    props: { display: 'popup', variant: 'auto', mobileBreakpoint: 640, now },
    setup: (h) => options(h, 'variant', ['auto', 'desktop', 'mobile']),
  },
  'DATE-A03-F26': {
    title: 'Nesting inside dialogs',
    behaviour:
      'A modal popup closes alone on Escape and returns focus to the field.',
    props: { display: 'popup', modalPopup: true, now },
    setup: (h) => {
      h.button('toggle noReturnFocus', () => {
        h.el.noReturnFocus = !h.el.noReturnFocus;
      });
      watch(h, ['open-change']);
    },
  },
};
