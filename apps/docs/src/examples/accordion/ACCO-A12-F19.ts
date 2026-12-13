import {
  codemodSelectors,
  diffManifests,
  lintSelectors,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F19',
  title: 'Selector stability contract and migration lint',
  expected:
    'Switching versions shows added and deprecated selectors. Internal selector usage is flagged with a replacement, and the codemod preview shows the rewritten test.',
  controls: [
    choice('from', 'compare from', '0.1.0', ['0.1.0', '0.2.0']),
    check('internal', 'sample uses internal class', true),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.remove();
    const sample = values.internal
      ? "await page.click('.war-acc__btn');"
      : "await page.click('[data-testid=\"war-accordion-trigger-a\"]');";
    const diff = diffManifests(String(values.from), '0.2.0');
    log(
      [
        `added: ${diff.added.join(', ') || 'none'}`,
        `deprecated: ${diff.deprecated.join(', ') || 'none'}`,
        ...lintSelectors(sample).map(
          (f) => `line ${f.line}: ${f.kind} ${f.selector} -> ${f.suggestion}`,
        ),
        `codemod: ${codemodSelectors(sample)}`,
      ].join('\n'),
    );
  },
});
