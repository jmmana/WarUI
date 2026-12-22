import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A05-F02',
  title: 'Nested AND, OR and NOT groups',
  description:
    'Groups nest inside groups, each with AND or OR and an optional NOT, up to the depth and rule limits you set.',
  expectedBehavior:
    'At the depth limit "Add group" is disabled; at the rule limit a note says why nothing more can be added.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [
    {
      name: 'maxDepth',
      label: 'Depth limit',
      type: 'number',
      default: 3,
      min: 1,
      max: 5,
    },
    {
      name: 'maxRules',
      label: 'Rule limit',
      type: 'number',
      default: 8,
      min: 1,
      max: 20,
    },
  ],
  sources: queryBuilderSources(' max-depth="3" max-rules="8"', ''),
  async render(target, values) {
    await renderQueryBuilder(target, {
      maxDepth: Number(values.maxDepth),
      maxRules: Number(values.maxRules),
    });
  },
};

export default example;
