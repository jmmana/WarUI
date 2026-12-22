import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A06-F01',
  title: 'Reorder by drag and by keyboard',
  description:
    'With reorderable set, every rule and nested group has a handle. Drag it, or focus it and press the up and down arrows to move within, into and out of groups. The code loads only then.',
  expectedBehavior:
    'The move is announced, focus stays on the handle and Escape cancels a drag.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(' reorderable', ''),
  async render(target, values) {
    void values;
    await renderQueryBuilder(target, { reorderable: true });
  },
};

export default example;
