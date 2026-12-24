import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F14',
  title: 'Inference rules and overrides',
  description:
    'Rules steer what is inferred: include and exclude take globs (* and ?) over whole keys, and exclude wins. A label is made from the key: words split at case changes, _ and -, and runs of capitals stay (htmlURL reads Html URL). Raw keys are read out as written, which screen reader users may find hard to follow.',
  expectedBehavior:
    'Labels follow the strategy, excluded keys disappear, the prefix rule groups the border keys and the override changes only what it names.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'labelStrategy',
      type: 'select',
      default: 'sentence',
      options: ['sentence', 'title', 'raw', 'custom'].map((value) => ({
        label: value,
        value,
      })),
    },
    { name: 'exclude', label: 'exclude', type: 'text', default: '_*' },
    {
      name: 'prefix',
      label: 'Group by prefix',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'overrides',
      label: 'descriptorOverrides (JSON)',
      type: 'text',
      default: '{"maxRetryCount":{"description":"Tries","readOnly":true}}',
    },
  ],
  sources: propertyGridSources(
    "grid.inferenceRules = {\n  exclude: '_*',\n  labelStrategy: 'sentence',\n  categoryStrategy: 'prefix',\n};\ngrid.descriptorOverrides = { maxRetryCount: { readOnly: true } };\ngrid.value = model;",
  ),
  async render(target, values) {
    const strategy = String(values['strategy']);
    const readOverrides = () => {
      try {
        return JSON.parse(String(values['overrides'])) as object;
      } catch {
        return {};
      }
    };
    await renderPropertyGrid(target, {
      inferenceRules: {
        exclude: String(values['exclude']) || [],
        labelStrategy:
          strategy === 'custom'
            ? (key) => key.toUpperCase()
            : (strategy as 'sentence' | 'title' | 'raw'),
        ...(values['prefix'] ? { categoryStrategy: 'prefix' as const } : {}),
      },
      descriptorOverrides: readOverrides(),
      value: {
        maxRetryCount: 3,
        htmlURL: '/docs',
        page_size: 20,
        borderWidth: 1,
        borderStyle: 'solid',
        _cache: 'private',
      },
    });
  },
};

export default example;
