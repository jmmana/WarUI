import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A15-F06',
  title: 'Read-only view and one-line summary',
  description:
    'show-summary writes the condition on one line; readonly shows it as a list of sentences without controls.',
  expectedBehavior:
    'Toggling read-only removes every control and keeps the meaning.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [
    { name: 'readOnly', label: 'Read-only', type: 'checkbox', default: true },
  ],
  sources: queryBuilderSources(' show-summary readonly', ''),
  async render(target, values) {
    await renderQueryBuilder(target, {
      showSummary: true,
      readOnly: Boolean(values.readOnly),
    });
  },
};

export default example;
