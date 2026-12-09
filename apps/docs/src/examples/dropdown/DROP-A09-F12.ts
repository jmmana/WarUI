import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F12',
  'Vertical writing and script support',
  'Tall scripts and vertical text are not clipped.',
  {
    setup: ({ drop, button }) => {
      button('Thai', () => {
        drop.items = [{ id: 't', label: 'ผู้ใช้ที่นี่' }];
        drop.style.setProperty('--war-dropdown-item-height', '2.75rem');
        void drop.show();
      });
      button('Vertical', () => {
        drop.items = [{ id: 'j', label: '設定' }];
        drop.style.writingMode = 'vertical-rl';
        void drop.show();
      });
    },
    code: "button('Thai', () => { drop.items = [{ id: 't', label: 'ผู้ใช้ที่นี่' }]; drop.style.setProperty('--war-dropdown-item-height', '2.75rem'); void drop.show(); });\nbutton('Vertical', () => { drop.items = [{ id: 'j', label: '設定' }]; drop.style.writingMode = 'vertical-rl'; void drop.show(); });",
  },
);
