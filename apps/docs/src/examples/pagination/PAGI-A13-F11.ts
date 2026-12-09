import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F11',
  title: 'Keyboard Interaction Contract Test',
  description: 'The keyboard contract is replayed against the element.',
  expected: 'Every line reports pass.',
  attributes: [
    ['total-items', '95'],
    ['focus-strategy', 'roving'],
    ['keyboard-shortcuts', true],
  ],
  setup({ element, log, button }) {
    button('Run contract', async () => {
      const root = element.shadowRoot!;
      const press = async (key: string) => {
        root.activeElement?.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
        await element.updateComplete;
      };
      element.page = 1;
      await element.updateComplete;
      root.querySelector<HTMLElement>('[aria-current]')!.focus();
      for (const [key, page] of [
        ['End', 10],
        ['Home', 1],
        ['PageDown', 2],
        ['PageUp', 1],
      ] as const) {
        await press(key);
        log(
          `${key} -> ${element.page}: ${element.page === page ? 'pass' : 'FAIL'}`,
        );
        root.querySelector<HTMLElement>('[aria-current]')!.focus();
      }
    });
  },
});
