import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A02-F01',
  title: 'Rules over typed fields',
  description:
    'Add, change, duplicate, turn off and remove rules. Each field type offers its own operators and value editor, and the value is plain JSON.',
  expectedBehavior:
    'Add rule appends a rule about the first field and focuses it. The panel shows the JSON after every change.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources('', ''),
  async render(target, values) {
    void values;
    await renderQueryBuilder(target, { value: { join: 'and', items: [] } });
  },
};

export default example;
