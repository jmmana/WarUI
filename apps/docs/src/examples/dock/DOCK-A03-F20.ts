import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F20',
  'Tab strip toolbar actions',
  'Elements in the toolbar slot appear at the end of a strip.',
  {
    setup: ({ s, log, el }) => {
      const add = el('button', '+', {
        slot: 'toolbar',
        type: 'button',
        'aria-label': 'New file',
      });
      add.addEventListener('click', () => log('New file'));
      s.append(add);
    },
    code: "const add = el('button', '+', { slot: 'toolbar', type: 'button', 'aria-label': 'New file' });\nadd.addEventListener('click', () => log('New file'));\ns.append(add);",
  },
);
