import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F11',
  'Slots for custom content',
  'Custom content goes into the start and end slots.',
  {
    attributes: [['label', 'Message']],
    setup: ({ g, log, el }) => {
      g.append(el('span', '👤 To:', { slot: 'start' }));
      const send = el('button', 'Send', { slot: 'end', type: 'button' });
      send.addEventListener('click', () => log(`sent "${g.value}"`));
      g.append(send);
    },
    code: "g.append(el('span', '\ud83d\udc64 To:', { slot: 'start' }));\nconst send = el('button', 'Send', { slot: 'end', type: 'button' });\nsend.addEventListener('click', () => log(`sent \"${g.value}\"`));\ng.append(send);",
  },
);
