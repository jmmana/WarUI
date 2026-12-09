import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F10',
  'Portals and micro-frontends',
  'registerAs() defines the element again under another prefix.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      button('Register as mfe-', () => {
        if (!customElements.get('mfe-image-comparer'))
          (
            s.constructor as unknown as { registerAs(prefix: string): string }
          ).registerAs('mfe');
        const copy = doc.createElement('mfe-image-comparer');
        copy.setAttribute('label', 'Second registration');
        stage.append(copy);
        log(copy.tagName.toLowerCase());
      });
    },
    code: "button('Register as mfe-', () => { if (!customElements.get('mfe-image-comparer')) (s.constructor as unknown as { registerAs(prefix: string): string }).registerAs('mfe'); const copy = doc.createElement('mfe-image-comparer'); copy.setAttribute('label', 'Second registration'); stage.append(copy); log(copy.tagName.toLowerCase()); });",
  },
);
