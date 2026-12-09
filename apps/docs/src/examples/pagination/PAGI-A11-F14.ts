import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F14',
  title: 'Signal and reactive store interop',
  description: 'war-change feeds any store; the store can write back.',
  expected: 'Two subscribers see every change.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    let state = { page: 1 };
    const subscribers = new Set<(value: typeof state) => void>();
    const set = (value: typeof state) => {
      state = value;
      subscribers.forEach((notify) => notify(state));
    };
    subscribers.add((value) => log(`store page=${value.page}`));
    subscribers.add((value) => {
      element.page = value.page;
    });
    element.addEventListener('war-change', (event: Event) =>
      set({ page: (event as CustomEvent<{ page: number }>).detail.page }),
    );
    button('Store sets page 7', () => set({ page: 7 }));
  },
});
