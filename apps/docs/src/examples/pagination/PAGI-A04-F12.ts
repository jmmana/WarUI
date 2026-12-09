import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F12',
  title: 'Numeric-only input mode',
  description: 'Numeric mode removes non-digits while typing or pasting.',
  expected: 'Pasting "p.12" leaves "12"; free mode keeps the text.',
  attributes: [
    ['total-items', '500'],
    ['show-quick-jumper', true],
  ],
  events: ['war-jump', 'war-jump-error'],
  setup({ element, button }) {
    for (const mode of ['numeric', 'free'])
      button(mode, () => {
        element.jumperInputMode = mode;
      });
  },
});
