import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F08',
  'Multi-script fallback font stack (--war-spee-font-family)',
  'A font token covers every script the product needs.',
  {
    setup: ({ d, button }) => {
      d.actions = [{ id: 'a', label: 'Save · حفظ · 保存', icon: '↓' }];
      d.openDial();
      d.closeOnOutsideClick = false;
      button('Serif stack', () =>
        d.style.setProperty(
          '--war-speed-dial-font-family',
          'Georgia, "Noto Naskh Arabic", "Noto Serif JP", serif',
        ),
      );
    },
    code: "d.actions = [{ id: 'a', label: 'Save · حفظ · 保存', icon: '↓' }];\nd.openDial();\nd.closeOnOutsideClick = false;\nbutton('Serif stack', () => d.style.setProperty('--war-speed-dial-font-family', 'Georgia, \"Noto Naskh Arabic\", \"Noto Serif JP\", serif'));",
  },
);
