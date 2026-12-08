import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F11',
  'Imperative API and state',
  'State can be read and restored.',
  {
    setup: ({ s, log, button }) => {
      let saved = s.getState();
      button('Zoom on slide 3 and save', () => {
        s.open(2);
        s.zoomTo(2);
        saved = s.getState();
        log(saved);
      });
      button('Close', () => s.close());
      button('setState(saved)', () => s.setState(saved));
    },
    code: "let saved = s.getState();\nbutton('Zoom on slide 3 and save', () => { s.open(2); s.zoomTo(2); saved = s.getState(); log(saved); });\nbutton('Close', () => s.close());\nbutton('setState(saved)', () => s.setState(saved));",
  },
);
