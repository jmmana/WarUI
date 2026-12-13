import { runAxe } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F13',
  title: 'Automated axe accessibility checks',
  expected:
    'Each change rescans the demo subtree. Introduced violations are listed with their target, and restoring a valid configuration clears them.',
  controls: [
    choice('level', 'headingLevel', '3', ['1', '2', '3', '4', '5', '6']),
    check('breakLabel', 'break trigger (remove aria-expanded)', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.headingLevel = Number(values.level);
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    void accordion.updateComplete
      .then(() => Promise.all(accordion.getItems().map((i) => i.updateComplete)))
      .then(async () => {
        if (values.breakLabel)
          accordion
            .getItems()[0]
            ?.shadowRoot?.querySelector('[part=trigger]')
            ?.removeAttribute('aria-expanded');
        const report = await runAxe(accordion);
        log(
          report.violations.length === 0
            ? `0 violations (${report.checked} items scanned)`
            : report.violations
                .map((v) => `${v.impact} ${v.id}: ${v.help}`)
                .join('\n'),
        );
      });
  },
});
