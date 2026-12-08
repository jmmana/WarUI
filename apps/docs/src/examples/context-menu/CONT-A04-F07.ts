import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F07',
  'Prevent select under conditions',
  'Delete is vetoed.',
  {
    setup: ({ menu, log }) => {
      menu.addEventListener('war-before-select', (event) => {
        if ((event as CustomEvent<{ id: string }>).detail.id === 'delete') {
          event.preventDefault();
          log('delete vetoed');
        }
      });
    },
    code: "menu.addEventListener('war-before-select', (event) => {\n  if ((event as CustomEvent<{ id: string }>).detail.id === 'delete') { event.preventDefault(); log('delete vetoed'); }\n});",
  },
);
