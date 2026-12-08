import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);

export const eventDemos: Record<string, Feature> = {
  'DATE-A21-F01': {
    title: 'Change event with typed payload',
    behaviour:
      'Pick a day: war-value-change reports the new value, the previous one and the source.',
    props: { now },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A21-F02': {
    title: 'Input event for raw text',
    behaviour:
      'Type in the field: war-input-change fires on each keystroke with the raw text, before anything is committed.',
    props: { now },
    setup: (h) => watch(h, ['input-change', 'value-change']),
  },
  'DATE-A21-F03': {
    title: 'Open and close events',
    behaviour: 'Opening and closing the popup logs open-change.',
    props: { display: 'popup', now },
    setup: (h) => {
      watch(h, ['open-change']);
      h.button('Toggle', () => h.el.toggle());
    },
  },
  'DATE-A21-F05': {
    title: 'View-change event',
    behaviour:
      'Click the header title or use setView: view-change reports the new and previous view.',
    props: { now },
    setup: (h) => {
      watch(h, ['view-change']);
      h.button('setView year', () => void h.el.setView('year'));
    },
  },
  'DATE-A21-F06': {
    title: 'Navigation event for visible period',
    behaviour:
      'Next and Previous fire the navigation event with the direction.',
    props: { now },
    setup: (h) => watch(h, ['navigation']),
  },
  'DATE-A21-F08': {
    title: 'Out-of-range report',
    behaviour:
      'Select April 2 through the API while max is March 25: the value is clamped and range-violation says why.',
    props: { now, min: '2024-03-10', max: '2024-03-25' },
    setup: (h) => {
      watch(h, ['range-violation', 'value-change']);
      h.button('selectDate 2024-04-02', () =>
        h.el.selectDate({ year: 2024, month: 4, day: 2 }),
      );
    },
  },
  'DATE-A21-F10': {
    title: 'Imperative show() and hide()',
    behaviour: 'The buttons open and close the popup.',
    props: { display: 'popup', now },
    setup: (h) => {
      watch(h, ['open-change']);
      h.button('show()', () => h.el.show());
      h.button('hide()', () => h.el.hide());
    },
  },
  'DATE-A21-F11': {
    title: 'Imperative clear()',
    behaviour: 'clear() empties the value and returns whether it changed.',
    props: { now },
    setup: (h) => {
      watch(h, ['value-change', 'cleared']);
      h.button('clear()', () => h.log(`clear() -> ${h.el.clear()}`));
    },
  },
  'DATE-A21-F12': {
    title: 'Imperative goToMonth()',
    behaviour:
      'goToMonth(year, month) moves the panel without changing the value.',
    props: { now },
    setup: (h) => {
      watch(h, ['view-change']);
      h.button('goToMonth(2025, 6)', () => void h.el.goToMonth(2025, 6));
    },
  },
  'DATE-A21-F13': {
    title: 'Imperative setView()',
    behaviour:
      'setView() returns true for an allowed view and false for one outside minView/maxView.',
    props: { now, maxView: 'year' },
    setup: (h) => {
      h.button('setView month', () => h.log(`month ${h.el.setView('month')}`));
      h.button('setView decade', () =>
        h.log(`decade ${h.el.setView('decade')}`),
      );
    },
  },
  'DATE-A21-F14': {
    title: 'Imperative checkValidity()',
    behaviour: 'checkValidity() reports whether a required picker has a value.',
    props: { now, required: true, defaultValue: undefined },
    setup: (h) => {
      h.button('checkValidity()', () => h.log(`valid ${h.el.checkValidity()}`));
    },
  },
  'DATE-A21-F17': {
    title: 'Cancellable before-open hook',
    behaviour:
      'A war-before-open listener calls preventDefault(): the popup stays closed.',
    props: { display: 'popup', now },
    setup: (h) => {
      h.el.addEventListener('war-before-open', (e) => {
        h.log('before-open cancelled');
        e.preventDefault();
      });
      h.button('show()', () => h.el.show());
    },
  },
  'DATE-A21-F20': {
    title: 'Silent programmatic updates',
    behaviour:
      'clear({ silent: true }) empties the value without firing events.',
    props: { now },
    setup: (h) => {
      watch(h, ['value-change', 'cleared']);
      h.button('clear({ silent: true })', () => {
        h.el.clear({ silent: true });
        h.log('cleared silently');
      });
      h.button('clear()', () => void h.el.clear());
    },
  },
};
