import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F17',
  title: 'Item Order and Control Layout',
  description:
    'The step controls can be split around the numbers or grouped on one side.',
  expected: 'Each button moves the controls.',
  attributes: [
    ['total-pages', '20'],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ element, button }) {
    for (const value of ['split', 'start', 'end'])
      button(String(value), () => {
        element.controlsPosition = value;
      });
  },
});
