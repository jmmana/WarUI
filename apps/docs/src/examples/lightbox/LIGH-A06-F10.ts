import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F10',
  'Cross-origin and secure media',
  'An expired address is refreshed once when it fails.',
  {
    attributes: [
      ['mode', 'dock'],
      ['cross-origin', 'anonymous'],
    ],
    setup: ({ s, log, picture }) => {
      s.items = [{ src: '/expired-signature.png', alt: 'Signed address' }];
      s.refreshSource = async () => {
        log('refreshing the address');
        return picture('Fresh address', 120);
      };
    },
    code: "s.items = [{ src: '/expired-signature.png', alt: 'Signed address' }];\ns.refreshSource = async () => { log('refreshing the address'); return picture('Fresh address', 120); };",
  },
);
