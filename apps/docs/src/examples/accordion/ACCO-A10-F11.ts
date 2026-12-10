import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F11',
  title: 'setState with silent mode',
  expected: 'setState applies a list of values; silent mode skips the events.',
  controls: [check('silent', 'Silent', false)],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, values, log, button) => {
    accordion.addEventListener('war-expanded-change', () =>
      log('expanded-change fired'),
    );
    button('setState([shipping, warranty])', () => {
      accordion.setState(['shipping', 'warranty'], {
        silent: values.silent === true,
      });
      log(`open: ${accordion.getExpanded().join(', ')}`);
    });
  },
});
