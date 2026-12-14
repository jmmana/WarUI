import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F12',
  title: 'Cancellable beforePageChange guard',
  description:
    'A listener of war-before-change can cancel or delay a change with waitUntil.',
  expected:
    'While dirty, a change waits for the guard; refusing keeps the page and emits war-change-cancelled.',
  attributes: [['total-items', '95']],
  events: ['war-change-cancelled', 'war-guard-start', 'war-guard-end'],
  setup({ element, log, button }) {
    let dirty = true;
    let async = false;
    element.addEventListener('war-before-change', (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (!dirty) return;
      const verdict = () => globalThis.confirm('Discard unsaved changes?');
      if (async)
        detail.waitUntil(
          new Promise((resolve, reject) =>
            setTimeout(() => (verdict() ? resolve(true) : reject()), 1000),
          ),
        );
      else if (!verdict()) event.preventDefault();
    });
    button('Toggle dirty', () => log(`dirty=${(dirty = !dirty)}`));
    button('Toggle async guard', () => log(`async=${(async = !async)}`));
  },
});
