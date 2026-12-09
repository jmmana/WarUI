import { check } from '../../lib/element-example.js';
import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F15',
  title: 'Async content with loading and error states',
  expected:
    'Opening the item shows a spinner, then the text; a failing load shows an alert with a retry button.',
  controls: [check('fail', 'First load fails', true)],
  markup: () => item('report', 'Report'),
  setup: (accordion, values, log) => {
    let calls = 0;
    accordion.getItems()[0]!.loader = (signal) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          calls += 1;
          if (values.fail && calls === 1) reject(new Error('offline'));
          else resolve(`Loaded on attempt ${calls}.`);
        }, 600);
        signal.addEventListener('abort', () => clearTimeout(timer));
      });
    log('loads when opened');
  },
});
