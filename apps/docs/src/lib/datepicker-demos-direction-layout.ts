/** The right-to-left examples about where things sit and how they are written (DATE-A14). */
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';
import type { Control } from './examples.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);

const select = (name: string, label: string, values: readonly string[], chosen = values[0]!): Control => ({
  name,
  label,
  type: 'select',
  default: chosen,
  options: values.map((value) => ({ value, label: value })),
});

const assign = (h: Harness, values: Record<string, unknown>): void => {
  Object.assign(h.el, values);
};

/** Buttons that set one property to each of the values. */
const offer = (h: Harness, prop: string, values: readonly unknown[]): void => {
  for (const value of values) h.button(`${prop} = ${JSON.stringify(value) ?? 'unset'}`, () => assign(h, { [prop]: value }));
};

/** Outlines every box inside the picker, so that sides and spacing show. */
const outline = (h: Harness): void => {
  const style = h.doc.createElement('style');
  style.textContent = '* { outline: 1px dashed currentColor; outline-offset: -1px; }';
  h.button('Toggle outlines', () => (style.isConnected ? style.remove() : h.el.shadowRoot?.append(style)));
};

/** Puts the reader's own element in one of the adornment slots. */
const adorn = (h: Harness, slot: 'start-adornment' | 'end-adornment', text: string): void => {
  const found = h.el.querySelector(`[slot=${slot}]`);
  if (found) return found.remove();
  const span = h.doc.createElement('span');
  span.slot = slot;
  span.textContent = text;
  h.el.append(span);
};

export const directionLayoutDemos: Record<string, Feature> = {
  'DATE-A14-F04': {
    title: 'Mirrored navigation arrows',
    behaviour: 'In rtl the previous and next arrows swap sides and point the matching way; the events keep their meaning.',
    props: { display: 'inline', locale: 'en-US', now },
    controls: [select('dir', 'dir', ['rtl', 'ltr'])],
    setup: (h) => {
      offer(h, 'icons', [{ previous: '←', next: '→' }, undefined]);
      for (const mode of ['auto', 'always', 'never']) h.button(`iconMirror = ${mode}`, () => assign(h, { iconMirror: { previous: mode, next: mode } }));
      h.el.addEventListener('war-navigation', (e) => h.log(`navigation ${JSON.stringify((e as CustomEvent).detail)}`));
    },
  },
  'DATE-A14-F07': {
    title: 'Logical popup placement',
    behaviour: 'Start and end placements flip with the direction; left and right still work but warn, and 3.0.0 will refuse them.',
    props: { display: 'popup', placement: 'bottom-start', now },
    controls: [select('dir', 'dir', ['rtl', 'ltr'])],
    setup: (h) => {
      offer(h, 'placement', ['bottom-start', 'bottom-end', 'top-start', 'top-end']);
      offer(h, 'popupOffset', [4, 16]);
      h.button('Open or close', () => (h.el.open ? h.el.hide() : h.el.show()));
      h.el.addEventListener('war-placement-change', (e) => h.log(`placement ${JSON.stringify((e as CustomEvent).detail)}`));
    },
  },
  'DATE-A14-F10': {
    title: 'Logical CSS throughout',
    behaviour:
      'Every rule uses logical properties, so dir alone mirrors the picker. --war-dp-cell-padding-inline-start and --war-dp-header-gap change the start padding of a cell and the gap of the header.',
    props: { display: 'inline', showWeekNumbers: true, now },
    controls: [select('dir', 'dir', ['rtl', 'ltr'])],
    setup: (h) => {
      for (const [name, value] of [['--war-dp-cell-padding-inline-start', '1.25rem'], ['--war-dp-header-gap', '2rem']] as const)
        h.button(`toggle ${name}`, () => h.el.style.setProperty(name, h.el.style.getPropertyValue(name) ? '' : value));
      outline(h);
      const sides = h.note('Sides', '');
      const show = () => void h.el.updateComplete.then(() => {
        const start = h.el.getResolvedDirection() === 'rtl' ? 'right' : 'left';
        sides.textContent = `inline-start: ${start}; inline-end: ${start === 'right' ? 'left' : 'right'}`;
      });
      new MutationObserver(show).observe(h.el, { attributes: true, attributeFilter: ['dir'] });
      show();
    },
  },
  'DATE-A14-F12': {
    title: 'Native digit systems in display and parsing',
    behaviour:
      'Digits are shown in the numbering system and can be typed in it. locale asks the locale for its own; parseAnyDigits reads any kind.',
    props: { mode: 'date', locale: 'ar-EG', numberingSystem: 'arab', inputMode: 'freeText', valueType: 'plain-date', now },
    controls: [
      select('numberingSystem', 'numberingSystem', ['arab', 'locale', 'latn', 'arabext']),
      { name: 'parseAnyDigits', label: 'Read any digits (parseAnyDigits)', type: 'checkbox', default: false },
    ],
    setup: (h) => {
      const out = h.note('Value', 'Value: none');
      h.el.addEventListener('war-value-change', (e) => (out.textContent = `Value: ${String((e as CustomEvent).detail.value)}`));
    },
  },
  'DATE-A14-F14': {
    title: 'Logical placement of input adornments',
    behaviour:
      'The calendar and clear buttons and the two adornment slots follow the reading direction; triggerPosition moves the calendar button to the start.',
    props: { display: 'popup', clearable: true, defaultValue: '2024-03-15', now },
    controls: [
      select('dir', 'dir', ['rtl', 'ltr']),
      select('triggerPosition', 'triggerPosition', ['end', 'start']),
      { name: 'clearable', label: 'Clearable', type: 'checkbox', default: true },
    ],
    setup: (h) => {
      h.button('Start adornment', () => adorn(h, 'start-adornment', 'From'));
      h.button('End adornment', () => adorn(h, 'end-adornment', 'UTC'));
    },
  },
};
