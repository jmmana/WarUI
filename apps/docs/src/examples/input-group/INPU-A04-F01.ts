import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F01',
  'Group validation state',
  'One status and message colour the whole group.',
  {
    attributes: [
      ['label', 'Username'],
      ['prefix', '@'],
      ['status-icon', true],
    ],
    setup: ({ g, button }) => {
      for (const status of ['error', 'warning', 'success', 'none'] as const)
        button(status, () => {
          g.status = status;
          g.message = status === 'none' ? '' : `This is a ${status} message`;
        });
    },
    code: "for (const status of ['error', 'warning', 'success', 'none'] as const) button(status, () => { g.status = status; g.message = status === 'none' ? '' : `This is a ${status} message`; });",
  },
);
