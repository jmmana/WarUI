/** The right-to-left examples about which direction the picker takes (DATE-A14). */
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

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`));
};

/** Prints the direction the picker resolved, after every change that can move it. */
const readout = (h: Harness) => {
  const out = h.note('Resolved direction', '');
  const show = () => void h.el.updateComplete.then(() => (out.textContent = `Resolved direction: ${h.el.getResolvedDirection()}`));
  show();
  h.el.addEventListener('war-direction-change', show);
  return show;
};

/** Wraps the picker in a container whose `dir` the reader changes. */
const container = (h: Harness): void => {
  const wrapper = h.doc.createElement('div');
  wrapper.setAttribute('dir', 'rtl');
  h.el.replaceWith(wrapper);
  wrapper.append(h.el);
  const show = readout(h);
  for (const value of ['ltr', 'rtl', 'none'])
    h.button(`container dir = ${value}`, () => {
      if (value === 'none') wrapper.removeAttribute('dir');
      else wrapper.setAttribute('dir', value);
      show();
    });
  for (const value of ['ltr', 'rtl'])
    h.button(`html dir = ${value}`, () => {
      h.doc.documentElement.setAttribute('dir', value);
      show();
    });
};

/** Puts a second picker next to the first, each with its own direction. */
const pair = (h: Harness): void => {
  const other = h.doc.createElement('war-date-time-picker') as Harness['el'];
  Object.assign(other, { mode: 'date', label: 'Departure', display: 'popup', locale: 'en-US' });
  other.setAttribute('dir', 'ltr');
  h.el.after(other);
  h.button('Swap directions', () => {
    const first = h.el.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
    h.el.setAttribute('dir', first);
    other.setAttribute('dir', first === 'rtl' ? 'ltr' : 'rtl');
  });
  h.button('Open both', () => {
    h.el.show();
    other.show();
  });
  for (const [label, value] of [['portal: body', undefined], ['portal: inline', 'inline']] as const)
    h.button(label, () => {
      h.el.portalTarget = value;
      other.portalTarget = value;
    });
};

export const directionDemos: Record<string, Feature> = {
  'DATE-A14-F01': {
    title: 'Explicit RTL mode via the dir option',
    behaviour: 'With dir rtl the week starts on the right and days grow leftward; ltr restores it at once.',
    props: { display: 'inline', now },
    controls: [
      select('dir', 'dir', ['rtl', 'ltr']),
      select('locale', 'Locale', ['he-IL', 'ar-EG', 'en-US']),
      { name: 'showAdjacentDays', label: 'Show outside days', type: 'checkbox', default: true },
    ],
  },
  'DATE-A14-F02': {
    title: 'Automatic direction detection from the document',
    behaviour: 'With dir auto, or no dir, the picker takes the direction of the nearest ancestor, then of the page.',
    props: { display: 'inline', dir: 'auto', observeDirection: true, now },
    setup: container,
  },
  'DATE-A14-F03': {
    title: 'Locale-derived direction',
    behaviour: 'With directionSource locale, the script of the locale decides; an explicit dir always wins.',
    props: { display: 'inline', observeDirection: true, now },
    controls: [
      select('directionSource', 'directionSource', ['locale', 'dom']),
      select('locale', 'Locale', ['fa-IR', 'ar-SA', 'he-IL', 'ur-PK', 'en-GB', 'ar-Latn']),
    ],
    setup: (h) => {
      const show = readout(h);
      for (const value of ['ltr', 'rtl', 'none'])
        h.button(`explicit dir = ${value}`, () => {
          if (value === 'none') h.el.removeAttribute('dir');
          else h.el.setAttribute('dir', value);
          show();
        });
    },
  },
  'DATE-A14-F06': {
    title: 'Keyboard arrow semantics follow reading direction',
    behaviour: 'In rtl the left arrow moves to the next day; Home, End and the vertical arrows keep their meaning.',
    props: { display: 'inline', locale: 'he-IL', now },
    controls: [select('dir', 'dir', ['rtl', 'ltr']), { name: 'keyLog', label: 'Key log', type: 'checkbox', default: true }],
    setup: (h) => {
      const focused = h.note('Focused date', 'Focused date: none');
      h.el.addEventListener('keydown', (event) => {
        if ((h.el as unknown as { keyLog?: boolean }).keyLog) h.log(`key ${event.key}`);
        void h.el.updateComplete.then(() => (focused.textContent = `Focused date: ${h.el.getFocusedDate()}`));
      });
    },
  },
  'DATE-A14-F11': {
    title: 'Bidi-isolated formatted value in the input',
    behaviour: 'bidiIsolation auto isolates a numeric date in an rtl field; the value holds no control characters.',
    props: { display: 'inline', dir: 'rtl', locale: 'he-IL', showInput: true, now },
    controls: [
      select('bidiIsolation', 'bidiIsolation', ['auto', 'on', 'off'], 'on'),
      select('format', 'Format', ['dd/MM/yyyy', 'd MMMM yyyy', 'yyyy-MM-dd']),
      select('inputDir', 'inputDir', ['auto', 'ltr', 'rtl'], 'ltr'),
    ],
  },
  'DATE-A14-F16': {
    title: 'Multi-month view ordering in RTL',
    behaviour: 'In right-to-left the first month sits on the right and focus crosses panels leftward.',
    props: {
      display: 'inline',
      locale: 'he-IL',
      selection: 'range',
      defaultValue: undefined,
      defaultRangeValue: { start: '2024-03-28', end: '2024-04-04' },
      now,
    },
    controls: [
      select('dir', 'dir', ['rtl', 'ltr']),
      { name: 'numberOfMonths', label: 'Months', type: 'number', default: 2, min: 1, max: 3 },
      { name: 'pagedNavigation', label: 'Paged navigation', type: 'checkbox', default: false },
    ],
  },
  'DATE-A14-F17': {
    title: 'Runtime direction switching without remount',
    behaviour: 'Switching the language mirrors the open picker, keeps its date and focus and reports the change once.',
    props: { display: 'popup', directionSource: 'locale', observeDirection: true, locale: 'en-US', now },
    controls: [{ name: 'keepOpen', label: 'Keep the popup open', type: 'checkbox', default: true }],
    setup: (h) => {
      watch(h, ['direction-change']);
      for (const locale of ['en-US', 'ar-EG'])
        h.button(`language ${locale.slice(0, 2)}`, () => {
          h.el.locale = locale;
          if ((h.el as unknown as { keepOpen?: boolean }).keepOpen) h.el.show();
        });
    },
  },
  'DATE-A14-F19': {
    title: 'Opposite-direction picker in a mixed page',
    behaviour: 'One picker is rtl and one ltr; each popup keeps its own direction and the page is not touched.',
    props: { display: 'popup', locale: 'ar-EG', now },
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
      pair(h);
    },
  },
  'DATE-A14-F20': {
    title: 'Localised screen reader labelling in RTL',
    behaviour: 'Dates are named in the locale, month changes are announced politely and ariaLabels override the defaults.',
    props: { display: 'popup', uiLocale: 'ar', now },
    controls: [select('locale', 'Locale', ['ar', 'he-IL', 'fa-IR'])],
    setup: (h) => {
      watch(h, ['announce']);
      h.el.setAttribute('dir', 'rtl');
      h.button('Custom ariaLabels', () => {
        h.el.ariaLabels = { next: 'Following month' };
      });
    },
  },
};
