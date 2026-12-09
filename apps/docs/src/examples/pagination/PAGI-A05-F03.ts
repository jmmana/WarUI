import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F03',
  title: 'Built-in Summary Presets',
  description: 'Three presets: range, page and total.',
  expected: 'Each button switches the wording of the same state.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    for (const preset of ['range', 'page', 'total'])
      button(preset, () => {
        element.infoPreset = preset;
      });
  },
});
