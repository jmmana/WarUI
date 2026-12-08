import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F08',
  'Empty, loading and invalid data states',
  'Empty, loading and invalid states show their content.',
  {
    attributes: [
      ['label', 'States'],
      ['empty-content', 'Nothing to choose'],
    ],
    setup: ({ s, button }) => {
      button('Empty', () => {
        s.loading = false;
        s.invalid = false;
        s.items = [];
      });
      button('Loading', () => {
        s.loading = true;
      });
      button('Invalid', () => {
        s.loading = false;
        s.invalid = true;
      });
    },
    code: "button('Empty', () => { s.loading = false; s.invalid = false; s.items = []; });\nbutton('Loading', () => { s.loading = true; });\nbutton('Invalid', () => { s.loading = false; s.invalid = true; });",
  },
);
