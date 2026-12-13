import { runConformanceSuite } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

const variants: Record<string, string> = {
  faithful: '',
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
          const html = variants[String(values.variant)]!;
          if (!html) {
            const real = document.createElement('war-accordion-list');
            (real as unknown as { testIds: string }).testIds = 'always';
            (real as unknown as { items: unknown[] }).items = ['a', 'b'].map(
              (value) => ({ value, header: value, content: value }),
            );
            return real;
          }
          const wrap = document.createElement('div');
          wrap.innerHTML = html;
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
