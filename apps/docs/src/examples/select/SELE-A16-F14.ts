import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F14',
  'Suffix action',
  'A button after the trigger that works on its own.',
  {
    setup: (e) => {
      const add = e.ownerDocument.createElement('button');
      add.slot = 'suffix';
      add.type = 'button';
      add.textContent = '+ Kiwi';
      add.addEventListener('click', () => {
        e.options = [{ value: 'kiwi', label: 'Kiwi' }];
        e.value = 'kiwi';
      });
      e.append(add);
    },
  },
);
