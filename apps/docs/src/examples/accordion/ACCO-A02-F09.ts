import { check, choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F09',
  title: 'Programmatic open, close and toggle',
  expected: 'The methods return their outcome and can focus the header.',
  controls: [
    choice('target', 'Target item', 'warranty', [
      'shipping',
      'returns',
      'warranty',
    ]),
    check('focus', 'Focus header'),
  ],
  setup: (accordion, values, log, button) => {
    for (const method of ['open', 'close', 'toggle'] as const)
      button(`${method}()`, () => {
        const result = accordion[method](String(values.target), {
          focus: !!values.focus,
          scrollIntoView: true,
        });
        log(
          `${result.status}; expanded: ${JSON.stringify(accordion.getExpanded())}`,
        );
      });
  },
});
