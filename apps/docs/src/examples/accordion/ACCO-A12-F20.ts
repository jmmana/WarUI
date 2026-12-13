import { runConformanceSuite } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

const variants: Record<string, string> = {
  faithful:
    '<h3><button aria-expanded="false" aria-controls="p1" data-testid="t1">Shipping</button></h3><div id="p1" hidden>Details</div>',
  'drops aria-controls':
    '<h3><button aria-expanded="false" data-testid="t1">Shipping</button></h3><div id="p1" hidden>Details</div>',
};

export default accordionExample({
  id: 'ACCO-A12-F20',
  title: 'Conformance test kit for wrappers and custom themes',
  expected:
    'The broken variant produces failing checks with fix hints. Skipped checks are listed with their reason and never counted as passes.',
  controls: [
    choice('variant', 'wrapper variant', 'faithful', Object.keys(variants)),
    choice('skip', 'skip a11y.aria-controls', 'no', ['no', 'yes']),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.remove();
    button('Run conformance', () => {
      void runConformanceSuite(
        () => {
          const wrap = document.createElement('div');
          wrap.innerHTML = variants[String(values.variant)]!;
          return wrap;
        },
        values.skip === 'yes'
          ? { skip: { 'a11y.aria-controls': 'custom region wiring' } }
          : {},
      ).then((report) =>
        log(
          [
            `${report.passed} passed, ${report.failed} failed, ${report.skipped} skipped`,
            ...report.results
              .filter((r) => r.status !== 'pass')
              .map((r) => `${r.status} ${r.id}: ${r.hint ?? r.reason}`),
          ].join('\n'),
        ),
      );
    });
  },
});
