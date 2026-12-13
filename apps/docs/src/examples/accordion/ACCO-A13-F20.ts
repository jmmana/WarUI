import { attachAccordionInstrumentation, createTelemetryMonitor } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F20',
  title: 'Zero-telemetry verification demo',
  expected:
    'Counters stay at zero with any interaction. Turning the hook on only logs to the panel; it never sends anything.',
  controls: [check('hook', 'enable local instrumentation hook', false)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = ['Shipping', 'Returns', 'Warranty'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const monitor = createTelemetryMonitor();
    const hooked: string[] = [];
    if (values.hook)
      attachAccordionInstrumentation(accordion, (i) => hooked.push(`${i.type}: ${JSON.stringify(i.value)}`));
    const show = () =>
      log(`${JSON.stringify(monitor.counters())}${hooked.length ? `\nhook: ${hooked.join(' | ')}` : ''}`);
    accordion.addEventListener('war-value-change', () => setTimeout(show, 0));
    button('Reset counters', () => {
      monitor.reset();
      hooked.length = 0;
      show();
    });
    show();
  },
});
