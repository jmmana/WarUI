import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F03',
  'Required, optional and touched states',
  'Required, touched and dirty flags update as you edit.',
  {
    attributes: [
      ['label', 'Email'],
      ['required', true],
    ],
    setup: ({ g, log }) => {
      g.addEventListener('war-input', () =>
        log(`dirty ${g.dirty} touched ${g.touched}`),
      );
      g.addEventListener('war-change', () =>
        log(`dirty ${g.dirty} touched ${g.touched}`),
      );
    },
    code: "g.addEventListener('war-input', () => log(`dirty ${g.dirty} touched ${g.touched}`));\ng.addEventListener('war-change', () => log(`dirty ${g.dirty} touched ${g.touched}`));",
  },
);
