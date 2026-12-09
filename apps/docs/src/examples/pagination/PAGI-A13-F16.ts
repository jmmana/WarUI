import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F16',
  title: 'Pseudo-Localisation and RTL Test Mode',
  description:
    'Pseudo-localized text and RTL expose clipping and hard-coded strings.',
  expected: 'Every string gets accents and brackets.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
  ],
  setup({ element, button }) {
    button('Pseudo-localize', () => {
      element.messages = {
        paginationRange: '[!! {range} öf {total} !!]',
        paginationPageSize: '[!! Röws pér pâgé !!]',
        paginationJump: '[!! Gö tö pâgé !!]',
      };
    });
    button('Right to left', () => {
      element.dir = 'rtl';
    });
  },
});
