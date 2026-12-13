import {
  buildSupportMatrix,
  detectBrowser,
  runAccordionSmokeTest,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A12-F16',
  title: 'Cross-browser support matrix explorer',
  expected:
    "The matrix is built from CI artifacts only; suites without artifacts read 'No data'. Detect my browser runs a live smoke test of expand, collapse and keyboard.",
  controls: [],
  markup: () => '',
  setup(accordion, _values, log, button) {
    accordion.remove();
    const matrix = buildSupportMatrix([]);
    button('Detect my browser', () => {
      const me = detectBrowser(navigator.userAgent);
      void runAccordionSmokeTest().then((results) =>
        log(
          [
            `${me.browser} ${me.version} (${me.supported ? 'supported' : 'best effort'})`,
            matrix.stale ? 'warning: no fresh CI data' : 'matrix data is fresh',
            ...results.map((r) => `${r.pass ? 'Pass' : 'Fail'} ${r.check}`),
          ].join('\n'),
        ),
      );
    });
  },
});
