import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A04-F05',
  title: 'Async options and a custom editor',
  description:
    'A list field may load its options from a function, and any field may bring its own editor.',
  expectedBehavior:
    'The country list shows Loading and then the options. The score uses a range slider.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(
    '',
    "builder.fields = [{ name: 'country', type: 'list', options: () => fetch('/countries').then((r) => r.json()) }];",
  ),
  async render(target, values) {
    void values;
    await renderQueryBuilder(target, {
      fields: [
        {
          name: 'country',
          label: 'Country',
          type: 'list',
          options: () =>
            new Promise((resolve) =>
              setTimeout(resolve, 600, [
                { value: 'co', label: 'Colombia' },
                { value: 'es', label: 'Spain' },
              ]),
            ),
        },
        {
          name: 'score',
          label: 'Score',
          type: 'number',
          editor: ({ rule, label, disabled, setValue }) => {
            const slider = target.ownerDocument.createElement('input');
            slider.type = 'range';
            slider.disabled = disabled;
            slider.setAttribute('aria-label', label);
            slider.value = String(rule.value ?? 50);
            slider.addEventListener('change', () =>
              setValue(Number(slider.value)),
            );
            return slider;
          },
        },
      ],
      value: {
        join: 'and',
        items: [
          { field: 'country', op: 'equals', value: 'co' },
          { field: 'score', op: 'greaterThan', value: 70 },
        ],
      },
    });
  },
};

export default example;
