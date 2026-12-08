import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const popup = { display: 'popup', defaultValue: '2024-03-15' };
const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const controls = (h: Harness) => {
  h.button('show()', () => h.el.show());
  h.button('hide()', () => h.el.hide());
  h.button('toggle()', () => h.el.toggle());
};

export const popupDemos: Record<string, Feature> = {
  'DATE-A03-F01': {
    title: 'Default popup opens from the input',
    behaviour:
      'Click the input: the calendar opens below it. Pick a day and the popup closes. open-change is logged.',
    props: { ...popup, openOnInputClick: true },
    setup: (h) => watch(h, ['open-change']),
  },
  'DATE-A03-F03': {
    title: 'Configurable open triggers',
    behaviour:
      'Focus does not open it and a click on the text does not either; only the calendar button does.',
    props: { ...popup, openOnInputClick: false, openOnFocus: false },
    setup: (h) => watch(h, ['open-change']),
  },
  'DATE-A03-F04': {
    title: 'Keyboard open',
    behaviour: 'Focus the input and press Alt+ArrowDown: the popup opens.',
    props: { ...popup, openOnKey: true },
    setup: (h) => watch(h, ['open-change']),
  },
  'DATE-A03-F05': {
    title: 'Escape dismissal',
    behaviour:
      'Open the popup and press Escape: it closes and focus returns to the field. keepOnEscape would ignore the key.',
    props: popup,
    setup: (h) => {
      watch(h, ['open-change']);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A03-F06': {
    title: 'Outside-click dismissal',
    behaviour:
      'Click empty page space: the popup closes. The "Helper" button is on the ignore list and leaves it open.',
    props: { ...popup, outsideIgnore: '#helper' },
    setup: (h) => {
      watch(h, ['open-change']);
      const helper = h.button('Helper', () => h.log('helper clicked'));
      helper.id = 'helper';
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A03-F07': {
    title: 'Dismiss on Tab out',
    behaviour: 'With the popup open, Tab out of the picker: it closes.',
    props: { ...popup, closeOnTabOut: true },
    setup: (h) => {
      watch(h, ['open-change']);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A03-F08': {
    title: 'Close on select',
    behaviour:
      'closeOnSelect is off: picking a day keeps the popup open until you press Close.',
    props: { ...popup, closeOnSelect: false },
    setup: (h) => {
      watch(h, ['open-change', 'value-change']);
      h.button('Open', () => h.el.show());
      h.button('Close', () => h.el.hide());
    },
  },
  'DATE-A03-F09': {
    title: 'Disabled and read-only guards',
    behaviour:
      'While disabled, show() does nothing. Re-enable it and the popup opens.',
    props: { ...popup, disabled: true },
    setup: (h) => {
      h.button('Open', () => h.el.show());
      h.button('Enable', () => {
        h.el.disabled = false;
      });
      h.button('Disable', () => {
        h.el.disabled = true;
      });
    },
  },
  'DATE-A03-F10': {
    title: 'Open state and imperative methods',
    behaviour:
      'show(), hide() and toggle() change the open property; setting open directly does the same.',
    props: popup,
    setup: (h) => {
      watch(h, ['open-change']);
      controls(h);
      h.button('open = true', () => {
        h.el.open = true;
      });
    },
  },
  'DATE-A03-F11': {
    title: 'Cancelable open',
    behaviour:
      'A before-open listener cancels the next open; "Allow" removes the block.',
    props: popup,
    setup: (h) => {
      let block = true;
      h.el.addEventListener('war-before-open', (e) => {
        h.log(block ? 'before-open cancelled' : 'before-open allowed');
        if (block) e.preventDefault();
      });
      watch(h, ['open-change']);
      h.button('Open', () => h.el.show());
      h.button('Allow', () => {
        block = false;
      });
    },
  },
  'DATE-A03-F12': {
    title: 'Preferred placement',
    behaviour:
      'Pick a placement; the popup opens on that side of the field.',
    props: { ...popup, placement: 'top-start' },
    setup: (h) => {
      for (const p of ['top-start', 'bottom-end', 'right-start'])
        h.button(p, () => {
          h.el.placement = p;
          h.el.show();
        });
    },
  },
  'DATE-A03-F13': {
    title: 'Offset from the field',
    behaviour: 'The popup sits 24px away from the field instead of 4px.',
    props: { ...popup, popupOffset: 24 },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A03-F21': {
    title: 'Scroll handling',
    behaviour:
      'With scrollPolicy "close", scrolling the page closes the open popup.',
    props: { ...popup, scrollPolicy: 'close' },
    setup: (h) => {
      watch(h, ['open-change']);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A03-F23': {
    title: 'Open and close animation',
    behaviour: 'The popup fades in; noAnimation would make it instant.',
    props: { ...popup, popupAnimation: 'fade' },
    setup: (h) => h.button('Toggle', () => h.el.toggle()),
  },
};
