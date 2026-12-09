import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F13',
  'Prefix',
  'Content slotted before the value.',
  {
    setup: (e) => {
      const icon = e.ownerDocument.createElement('span');
      icon.slot = 'prefix';
      icon.textContent = '★';
      e.append(icon);
    },
  },
);
