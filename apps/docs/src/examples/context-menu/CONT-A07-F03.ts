import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F03',
  'Focus management and restoration',
  'Focus returns to the area on close.',
  {
    setup: ({ area, log }) => {
      area.addEventListener('focus', () => log('focus restored to the area'));
    },
    code: "area.addEventListener('focus', () => log('focus restored to the area'));",
  },
);
