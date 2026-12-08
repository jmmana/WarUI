import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F07',
  'Persisted preferences',
  'Panel and caption preferences survive a reload.',
  {
    attributes: [
      ['mode', 'dock'],
      ['persist-key', 'war-lightbox-demo'],
    ],
    setup: ({ s, button, make }) => {
      s.toolbarItems = ['info'];
      button('Toggle information panel', () => {
        s.open();
        s.toggleInfo();
      });
      button('Recreate (reads storage)', () => {
        const copy = make({ mode: 'dock', 'persist-key': 'war-lightbox-demo' });
        copy.open();
      });
      button('resetPreferences()', () => s.resetPreferences());
    },
    code: "s.toolbarItems = ['info'];\nbutton('Toggle information panel', () => { s.open(); s.toggleInfo(); });\nbutton('Recreate (reads storage)', () => { const copy = make({ mode: 'dock', 'persist-key': 'war-lightbox-demo' }); copy.open(); });\nbutton('resetPreferences()', () => s.resetPreferences());",
  },
);
