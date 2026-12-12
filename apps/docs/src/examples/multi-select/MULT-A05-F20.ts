import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F20',
  'Retry Failed Creations',
  'Failed entries stay in failedEntries for retryCreate or dismissFailed.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createHandler = () => Promise.reject(new Error('server'));
    },
    actions: [['Failed', (f) => ({ failed: f.failedEntries })]],
  },
);
