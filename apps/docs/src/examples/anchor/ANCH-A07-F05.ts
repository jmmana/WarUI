import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F05',
  'Bidirectional text',
  'Labels are isolated, so Latin names keep their order inside Arabic.',
  {
    setup: ({ d }) => {
      d.dir = 'rtl';
      d.items = [
        { id: 'install', label: 'تثبيت npm (v10)' },
        { id: 'usage', label: 'استخدام WarUI 2.0' },
      ];
    },
    code: "d.dir = 'rtl';\nd.items = [{ id: 'install', label: 'تثبيت npm (v10)' }, { id: 'usage', label: 'استخدام WarUI 2.0' }];",
  },
);
