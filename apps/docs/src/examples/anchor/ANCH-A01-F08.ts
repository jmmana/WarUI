import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F08',
  'Link metadata, icons and badges',
  'A link can show an icon, a badge and a description.',
  {
    setup: ({ d }) => {
      d.items = [
        { id: 'introduction', label: 'Introduction', icon: '★', badge: 'New' },
        {
          id: 'install',
          label: 'Install',
          icon: '↓',
          description: '2 minutes',
        },
        { id: 'usage', label: 'Usage' },
      ];
    },
    code: "d.items = [{ id: 'introduction', label: 'Introduction', icon: '★', badge: 'New' }, { id: 'install', label: 'Install', icon: '↓', description: '2 minutes' }, { id: 'usage', label: 'Usage' }];",
  },
);
