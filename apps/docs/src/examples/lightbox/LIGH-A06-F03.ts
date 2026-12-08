import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F03',
  'Error handling and retry',
  'A broken picture shows an error and can be retried.',
  {
    setup: ({ s, button, picture }) => {
      s.items = [{ src: '/not-there.png', alt: 'Broken picture' }];
      button('Fix the address and retry', () => {
        s.updateItem(0, { src: picture('Recovered', 90) });
        s.retry();
      });
    },
    code: "s.items = [{ src: '/not-there.png', alt: 'Broken picture' }];\nbutton('Fix the address and retry', () => { s.updateItem(0, { src: picture('Recovered', 90) }); s.retry(); });",
  },
);
