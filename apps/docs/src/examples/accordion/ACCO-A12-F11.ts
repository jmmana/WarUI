import { accordionStateSuite, runAccordionSuite } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F11',
  title: 'Unit suite showcase: state logic',
  expected:
    'All tests pass by default. Injecting the regression turns tests red with readable errors and the summary updates.',
  controls: [check('regression', 'inject regression', false)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.remove();
    const run = async (group?: string) => {
      const results = await runAccordionSuite(accordionStateSuite, {
        injectRegression: Boolean(values.regression),
        group,
      });
      const passed = results.filter((r) => r.pass).length;
      log(
        [
          `${passed}/${results.length} passed`,
          ...results.map(
            (r) => `${r.pass ? 'pass' : 'FAIL'} [${r.group}] ${r.name}${r.error ? ` -- ${r.error}` : ''}`,
          ),
        ].join('\n'),
      );
    };
    button('Run all', () => void run());
    button('Run modes', () => void run('modes'));
  },
});
