import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F12',
  'Fallback and unsupported content',
  'Content that cannot load shows a message, a retry and a link.',
  {
    setup: ({ s }) => {
      s.items = [
        {
          src: '/missing-picture.png',
          title: 'Open the file anyway',
          alt: 'Missing',
        },
      ];
      s.fallback = 'We cannot show this file here.';
    },
    code: "s.items = [{ src: '/missing-picture.png', title: 'Open the file anyway', alt: 'Missing' }];\ns.fallback = 'We cannot show this file here.';",
  },
);
