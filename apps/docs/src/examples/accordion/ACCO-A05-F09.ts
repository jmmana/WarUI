import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F09',
  title: 'Async content loading with spinner',
  expected:
    'A spinner with role status shows while the loader runs, then the text replaces it.',
  controls: [],
  markup: () => item('data', 'Remote data'),
  setup: (accordion, _values, log) => {
    accordion.getItems()[0]!.loader = () =>
      new Promise((resolve) => setTimeout(() => resolve('Data arrived.'), 800));
    log('opens trigger the loader');
  },
});
