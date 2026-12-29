import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default createEditExample({
  featureId: 'TREE-A12-F19',
  title: 'Optimistic saving',
  description: 'The name shows at once and goes back if the server refuses.',
  expectedBehavior:
    'With a failing server the name returns, with a mark and a Retry button.',
  script: 'tree.onEditPersist = (change) => api.rename(change);',
  controls: [
    createChoice('outcome', 'Server', ['succeeds', 'fails']),
    createChoice('latency', 'Latency (ms)', ['1500', '300', '4000']),
  ],
  properties: (values) => ({
    saveMode: 'optimistic',
    onEditPersist: async () => {
      await delay(Number(values.latency));
      if (values.outcome === 'fails') throw new Error('The name is locked');
    },
  }),
});
