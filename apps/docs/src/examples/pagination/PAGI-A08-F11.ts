import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F11',
  title: 'Arrow key navigation',
  description: 'Left and Right move focus, mirrored in right-to-left.',
  expected: 'Focus the pager and press the arrows.',
  attributes: [
    ['total-items', '95'],
    ['focus-strategy', 'roving'],
  ],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
    button('Toggle direction', () => {
      element.dir = element.dir === 'rtl' ? 'ltr' : 'rtl';
    });
  },
});
