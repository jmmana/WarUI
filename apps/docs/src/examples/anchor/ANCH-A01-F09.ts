import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F09',
  'Disabled and hidden links',
  'Disabled links cannot be followed; hidden ones are not listed.',
  {
    setup: ({ d }) => {
      d.items = [
        { id: 'introduction', label: 'Introduction' },
        { id: 'install', label: 'Install (disabled)', disabled: true },
        { id: 'usage', label: 'Hidden', hidden: true },
        { id: 'reference', label: 'Reference' },
      ];
    },
    code: "d.items = [{ id: 'introduction', label: 'Introduction' }, { id: 'install', label: 'Install (disabled)', disabled: true }, { id: 'usage', label: 'Hidden', hidden: true }, { id: 'reference', label: 'Reference' }];",
  },
);
