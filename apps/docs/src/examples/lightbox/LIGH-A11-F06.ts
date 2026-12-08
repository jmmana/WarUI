import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F06',
  'Lazy loading of features',
  'A heavier slide renderer loads on first use.',
  {
    setup: async ({ s, log, button }) => {
      s.loadFeature = async () => {
        log('renderer loaded');
        return (item) => `Custom renderer for ${item.title}`;
      };
      button('prepare() and open', async () => {
        await s.prepare();
        s.open();
      });
    },
    code: "s.loadFeature = async () => { log('renderer loaded'); return (item) => `Custom renderer for ${item.title}`; };\nbutton('prepare() and open', async () => { await s.prepare(); s.open(); });",
  },
);
