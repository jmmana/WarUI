import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F08',
  'Empty, loading and invalid data states',
  'Empty, loading and invalid data each have a state.',
  {
    setup: ({ d, button }) => {
      button('Empty', () => {
        d.loading = false;
        d.items = [];
      });
      button('Loading', () => {
        d.loading = true;
      });
      button('Invalid', () => {
        d.loading = false;
        d.items = [
          null,
          { label: 'no id' },
          { id: 'usage', label: 'The valid one' },
        ] as never;
      });
    },
    code: "button('Empty', () => { d.loading = false; d.items = []; });\nbutton('Loading', () => { d.loading = true; });\nbutton('Invalid', () => { d.loading = false; d.items = [null, { label: 'no id' }, { id: 'usage', label: 'The valid one' }] as never; });",
  },
);
