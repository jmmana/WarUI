import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F07',
  'Error boundaries and recovery',
  'A failing handler shows an error and retry recovers.',
  {
    attributes: [
      ['label', 'Sync'],
      ['action-label', 'Sync'],
    ],
    setup: ({ g, log }) => {
      let attempts = 0;
      g.onSubmit = async () => {
        if (++attempts % 2) throw new Error('Network down');
        log('synced');
      };
    },
    code: "let attempts = 0;\ng.onSubmit = async () => { if (++attempts % 2) throw new Error('Network down'); log('synced'); };",
  },
);
