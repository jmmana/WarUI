import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F12',
  'Context menu',
  'Right-click the picture for a menu of actions.',
  {
    setup: ({ s }) => {
      s.contextMenuItems = [
        { id: 'save', label: 'Save' },
        { id: 'details', label: 'Details' },
      ];
    },
    code: "s.contextMenuItems = [{ id: 'save', label: 'Save' }, { id: 'details', label: 'Details' }];",
  },
);
