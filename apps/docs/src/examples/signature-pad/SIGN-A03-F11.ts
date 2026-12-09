import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F11',
  'Saved signature reuse',
  'With consent, persist-key keeps the signature on this device until removed.',
  {
    setup: ({ s, log, button }) => {
      button('I agree: keep it', () => {
        s.persistKey = 'war-demo-signature';
        s.setStrokes(s.getStrokes());
        log('kept on this device');
      });
      button('Remove saved copy', () => {
        s.persistKey = 'war-demo-signature';
        s.clear();
        log('removed');
      });
    },
    code: "button('I agree: keep it', () => { s.persistKey = 'war-demo-signature'; s.setStrokes(s.getStrokes()); log('kept on this device'); });\nbutton('Remove saved copy', () => { s.persistKey = 'war-demo-signature'; s.clear(); log('removed'); });",
  },
);
