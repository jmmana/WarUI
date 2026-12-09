import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F08',
  title: 'Async confirmation guard for unsaved edits',
  description:
    'An async guard holds the change until unsaved edits are confirmed.',
  expected: 'Pick a page, then keep or discard your edits.',
  attributes: [
    ['total-items', '95'],
    ['guard-timeout', '10000'],
  ],
  events: ['war-guard-start', 'war-guard-end', 'war-page-change'],
  setup({ element, button }) {
    let answer: (allowed: boolean) => void = () => {};
    element.addEventListener('war-before-change', (event: Event) => {
      (event as CustomEvent).detail.waitUntil(
        new Promise<boolean>((resolve) => (answer = resolve)),
      );
    });
    button('Discard edits and leave', () => answer(true));
    button('Stay here', () => answer(false));
  },
});
