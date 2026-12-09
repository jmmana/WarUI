import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F10',
  'Portals and micro-frontends',
  'registerAs() defines the element again under another prefix.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      button('Register as mfe-', () => {
        if (!customElements.get('mfe-signature-pad'))
          (
            s.constructor as unknown as { registerAs(prefix: string): string }
          ).registerAs('mfe');
        const copy = doc.createElement('mfe-signature-pad');
        copy.setAttribute('label', 'Second registration');
        stage.append(copy);
        log(copy.tagName.toLowerCase());
      });
    },
    code: "button('Register as mfe-', () => { if (!customElements.get('mfe-signature-pad')) (s.constructor as unknown as { registerAs(prefix: string): string }).registerAs('mfe'); const copy = doc.createElement('mfe-signature-pad'); copy.setAttribute('label', 'Second registration'); stage.append(copy); log(copy.tagName.toLowerCase()); });",
  },
);
