import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F14',
  title: 'Optional Go button',
  description: 'A Go button that is always shown, shown once typed, or never.',
  expected: 'The button appears as soon as the field has text.',
  attributes: [
    ['total-items', '95'],
    ['show-quick-jumper', true],
    ['jumper-button', 'when-dirty'],
  ],
  events: ['war-jump'],
  setup({ element, button }) {
    for (const mode of ['always', 'when-dirty', 'never'])
      button(mode, () => {
        element.jumperButton = mode;
      });
  },
});
