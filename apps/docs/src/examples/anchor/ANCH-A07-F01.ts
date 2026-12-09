import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F01',
  'Right-to-left mirroring',
  'Right to left mirrors the rail, indent and arrow keys.',
  {
    setup: ({ d, button }) => {
      d.dir = 'rtl';
      d.items = [
        { id: 'introduction', label: 'مقدمة' },
        {
          id: 'install',
          label: 'التثبيت',
          children: [{ id: 'usage', label: 'الاستخدام' }],
        },
      ];
      button('Toggle dir', () => {
        d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "d.dir = 'rtl';\nd.items = [{ id: 'introduction', label: 'مقدمة' }, { id: 'install', label: 'التثبيت', children: [{ id: 'usage', label: 'الاستخدام' }] }];\nbutton('Toggle dir', () => { d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
