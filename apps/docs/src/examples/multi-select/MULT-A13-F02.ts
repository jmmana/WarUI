import {
  warMultiSelectExample,
  keyState,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F02',
  'Pointer open and close of the panel via trigger regions',
  'The chevron toggles the panel and a click on the empty trigger area opens it and focuses the input.',
  [['chevron', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie'];
    },
    actions: [
      [
        'Click chevron',
        async (f) => {
          f.shadowRoot?.querySelector<HTMLElement>('[part=chevron]')?.click();
          await f.updateComplete;
          return keyState(f);
        },
      ],
      [
        'Click empty area',
        async (f) => {
          f.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.click();
          await f.updateComplete;
          return keyState(f);
        },
      ],
    ],
  },
);
