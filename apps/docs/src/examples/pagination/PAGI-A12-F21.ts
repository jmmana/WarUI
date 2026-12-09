import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F21',
  title: 'Stress and performance budget harness',
  description:
    'A harness times many real page changes against a budget you set.',
  expected: 'The average time per update is reported.',
  attributes: [['total-pages', '1000']],
  setup({ element, log, button }) {
    button('Run 200 page changes', async () => {
      const start = performance.now();
      for (let i = 0; i < 200; i++) {
        element.goTo((i % 999) + 2);
        await element.updateComplete;
      }
      const average = (performance.now() - start) / 200;
      log(
        `${average.toFixed(2)} ms per update, budget 16 ms: ${average < 16 ? 'within' : 'over'}`,
      );
    });
  },
});
