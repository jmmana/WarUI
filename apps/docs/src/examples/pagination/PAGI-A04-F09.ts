import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F09',
  title: 'Submit on Enter, on blur, or both',
  description: 'The jumper submits on Enter, on blur, or both.',
  expected: 'Choose a mode, type a page and press Enter or Tab.',
  attributes: [
    ['total-items', '500'],
    ['show-quick-jumper', true],
    ['jumper-submit-on', 'both'],
  ],
  events: ['war-jump'],
  setup({ element, button }) {
    for (const mode of ['enter', 'blur', 'both'])
      button(mode, () => {
        element.jumperSubmitOn = mode;
      });
  },
});
