import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default createEditExample({
  featureId: 'TREE-A12-F20',
  title: 'Pessimistic saving',
  description: 'The editor waits for the server.',
  expectedBehavior:
    'While saving the box is read only; a failure keeps the text and shows the reason.',
  script: "tree.saveMode = 'pessimistic';",
  controls: [
    createChoice('outcome', 'Server', ['succeeds', 'fails']),
    createChoice('latency', 'Latency (ms)', ['1500', '300', '4000']),
  ],
  properties: (values) => ({
    saveMode: 'pessimistic',
    onEditPersist: async () => {
      await delay(Number(values.latency));
      if (values.outcome === 'fails') throw new Error('The name is locked');
    },
  }),
});
