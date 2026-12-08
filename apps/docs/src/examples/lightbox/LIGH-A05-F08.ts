import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F08',
  'Custom buttons and actions',
  'Your own buttons act on the current slide.',
  {
    setup: ({ s }) => {
      s.actions = [
        { id: 'like', label: 'Like' },
        { id: 'report', label: 'Report' },
      ];
    },
    code: "s.actions = [{ id: 'like', label: 'Like' }, { id: 'report', label: 'Report' }];",
  },
);
