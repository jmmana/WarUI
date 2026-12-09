import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Designed states for loading, empty, invalid and partial data. Nulls, NaN, text and out-of-range numbers never throw, and each state tells people what to do next.',
    expectedBehavior:
      'Switch the data state. The tooltip shows its own message and announces it politely.',
    controls: [
      choice('state', 'Data state', 'invalid', [
        'ready',
        'loading',
        'empty',
        'invalid',
        'partial',
      ]),
    ],
    render(target, { state }) {
      const { button, tip, output } = demo(target);
      const options: Record<string, object> = {
        ready: { value: 42 },
        loading: { loading: true, content: '' },
        empty: {
          content: '',
          emptyMessage: 'No orders yet. Pick another month.',
        },
        invalid: {
          content: '',
          value: -3,
          valueMin: 0,
          invalid: 'Negative totals are not allowed. Check the source.',
        },
        partial: {
          pattern: 'chart',
          chartPoints: [
            { x: 0.2, y: 0.2, label: 'ok' },
            { x: Number.NaN, y: 0, label: 'bad' },
          ],
        },
      };
      const tooltip = tip(button('Monthly total'), {
        open: true,
        ...options[String(state)],
      });
      output(`Data state: ${tooltip.dataState}`);
    },
  },
  '<button type="button">Monthly total</button>',
  [
    ['empty-message', 'No orders yet. Pick another month.'],
    ['value-min', '0'],
    ['invalid', 'Negative totals are not allowed.'],
  ],
  'tip.value = Number.NaN; // missing\ntip.value = -3; // invalid when below value-min',
);
