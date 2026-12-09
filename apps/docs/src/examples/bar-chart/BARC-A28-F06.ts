import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F06',
  title: 'Seeded and SSR-stable internal IDs',
  description: '`idSeed` keeps internal ids stable between server and client.',
  expectedBehavior: 'The ids carry the seed.',
  code: "  idSeed: 'ssr-1',\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Show ids', () => log([...chart.shadowRoot!.querySelectorAll('svg [id]')].map((n) => n.id).join('\\n')));\n  },",
  props: {
    idSeed: 'ssr-1',
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Show ids', () =>
        log(
          [...chart.shadowRoot!.querySelectorAll('svg [id]')]
            .map((n) => n.id)
            .join('\n'),
        ),
      );
    },
  },
});
