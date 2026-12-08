import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F08',
  'Empty, loading and invalid data states',
  'Empty, loading and invalid states each show their content.',
  {
    attributes: [
      ['label', 'States'],
      ['pattern', 'tags'],
      ['empty-content', 'No recipients yet'],
      ['action-label', 'Send'],
    ],
    setup: ({ g, button }) => {
      button('Loading', () => {
        g.loading = !g.loading;
      });
      button('Invalid', () => {
        g.invalid = !g.invalid;
        g.message = g.invalid ? 'The data is invalid' : '';
      });
    },
    code: "button('Loading', () => { g.loading = !g.loading; });\nbutton('Invalid', () => { g.invalid = !g.invalid; g.message = g.invalid ? 'The data is invalid' : ''; });",
  },
);
