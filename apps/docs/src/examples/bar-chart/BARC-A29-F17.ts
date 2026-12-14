import { barChartExample, button, note } from '../../lib/bar-chart-example.js';

const payload = '{"__proto__":{"polluted":true},"layout":"stacked"}';

export default barChartExample({
  featureId: 'BARC-A29-F17',
  title: 'Prototype-pollution-safe option merging',
  description:
    'A JSON config with a __proto__ key is applied without side effects.',
  expectedBehavior:
    'Object.prototype stays clean and the ignored key is reported.',
  code: "  // setOptions copies own keys only and skips __proto__, constructor and prototype\n  chart.setOptions(JSON.parse(json));\n  chart.addEventListener('war-options-ignored', (e) => console.log(e.detail.keys));",
  props: {
    series: [{ key: 'sales' }, { key: 'costs' }],
    setup(chart, target) {
      const doc = target.ownerDocument;
      const input = doc.createElement('textarea');
      input.value = payload;
      input.rows = 3;
      input.style.width = '100%';
      input.setAttribute('aria-label', 'JSON config');
      target.append(input);
      const out = note(target, 'Object.prototype polluted? no');
      chart.addEventListener('war-options-ignored', (event) =>
        out(
          `Object.prototype polluted? ${({} as { polluted?: boolean }).polluted ? 'yes' : 'no'}\nIgnored: ${(event as CustomEvent<{ keys: string[] }>).detail.keys.join(', ')}`,
        ),
      );
      button(target, 'Apply', () =>
        chart.setOptions(JSON.parse(input.value) as Record<string, unknown>),
      );
    },
  },
});
