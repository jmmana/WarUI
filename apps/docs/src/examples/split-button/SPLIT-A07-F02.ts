import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F02',
  'RTL menu placement, collision avoidance & submenu direction mirroring',
  'Menu placement and submenus mirror in right-to-left.',
  {
    setup: ({ d, button }) => {
      d.dir = 'rtl';
      d.label = 'مشاركة';
      d.items = [
        { id: 'a', label: 'إرسال', children: [{ id: 'mail', label: 'بريد' }] },
      ];
      button('Open', () => d.show());
      button('Submenu to the start side', () => {
        d.submenuPlacement = 'start';
        void d.show();
      });
    },
    code: "d.dir = 'rtl';\nd.label = 'مشاركة';\nd.items = [{ id: 'a', label: 'إرسال', children: [{ id: 'mail', label: 'بريد' }] }];\nbutton('Open', () => d.show());\nbutton('Submenu to the start side', () => { d.submenuPlacement = 'start'; void d.show(); });",
  },
);
