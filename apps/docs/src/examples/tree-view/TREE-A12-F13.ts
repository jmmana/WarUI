import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default createEditExample({
  featureId: 'TREE-A12-F13',
  title: 'Asynchronous validation',
  description: 'A server check with a pending state.',
  expectedBehavior:
    'Names with admin are taken after 800 ms; only the last check counts.',
  script:
    "tree.validateAsync = async (value) => (value.includes('admin') ? 'Taken' : null);",
  controls: [
    createChoice('pending', 'Enter while checking', ['wait', 'block']),
  ],
  properties: (values) => ({
    commitWhilePending: values.pending as 'wait' | 'block',
    validateAsync: async (value) => {
      await delay(800);
      return value.includes('admin') ? 'Taken' : null;
    },
  }),
});
