import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F01',
  'Submit and loading button',
  'The button shows loading, then success or failure with a retry.',
  {
    attributes: [
      ['label', 'Email'],
      ['action-label', 'Send'],
    ],
    setup: ({ g }) => {
      let fail = true;
      g.onSubmit = () =>
        new Promise<void>((resolve, reject) =>
          setTimeout(() => {
            if (fail) reject(new Error('Server said no'));
            else resolve();
            fail = !fail;
          }, 700),
        );
    },
    code: "let fail = true;\ng.onSubmit = () => new Promise<void>((resolve, reject) => setTimeout(() => { if (fail) reject(new Error('Server said no')); else resolve(); fail = !fail; }, 700));",
  },
);
