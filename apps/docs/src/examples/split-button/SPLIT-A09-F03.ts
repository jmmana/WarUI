import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F03',
  'Fault-tolerant handling of malformed, null, or duplicate item inputs',
  'Null, id-less and duplicate entries are skipped.',
  {
    setup: async ({ d, log, button }) => {
      button('Feed bad data', async () => {
        d.items = [
          null,
          { label: 'no id' },
          { id: 'a', label: 'Valid' },
          { id: 'a', label: 'Duplicate' },
        ] as never;
        await d.show();
        log(d.shadowRoot!.querySelectorAll('[part~="item"]').length);
      });
    },
    code: "button('Feed bad data', async () => { d.items = [null, { label: 'no id' }, { id: 'a', label: 'Valid' }, { id: 'a', label: 'Duplicate' }] as never; await d.show(); log(d.shadowRoot!.querySelectorAll('[part~=\"item\"]').length); });",
  },
);
