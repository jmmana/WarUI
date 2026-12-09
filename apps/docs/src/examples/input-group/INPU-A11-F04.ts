import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F04',
  'Memory and cleanup',
  'Removing groups releases their document listeners.',
  {
    attributes: [['label', 'Cleanup']],
    setup: ({ doc, log, button, group }) => {
      let actions = 0;
      button('Mount, remove, press', () => {
        const made = Array.from({ length: 50 }, () => {
          const x = group();
          x.shortcuts = { 'alt+m': 'clear' };
          x.addEventListener('war-before-action', () => actions++);
          return x;
        });
        made.forEach((x) => x.remove());
        actions = 0;
        doc.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'm', altKey: true }),
        );
        log(`${actions} of 50 removed groups reacted`);
      });
    },
    code: "let actions = 0;\nbutton('Mount, remove, press', () => { const made = Array.from({ length: 50 }, () => { const x = group(); x.shortcuts = { 'alt+m': 'clear' }; x.addEventListener('war-before-action', () => actions++); return x; }); made.forEach((x) => x.remove()); actions = 0; doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', altKey: true })); log(`${actions} of 50 removed groups reacted`); });",
  },
);
