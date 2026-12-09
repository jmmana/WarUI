import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F10',
  'Portals and micro-frontends',
  'registerAs() defines the element again under another prefix.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      button('Register as mfe-', () => {
        if (!customElements.get('mfe-image-viewer'))
          (
            s.constructor as unknown as { registerAs(prefix: string): string }
          ).registerAs('mfe');
        const copy = doc.createElement('mfe-image-viewer');
        copy.setAttribute('label', 'Second registration');
        stage.append(copy);
        log(copy.tagName.toLowerCase());
      });
    },
    code: "button('Register as mfe-', () => { if (!customElements.get('mfe-image-viewer')) (s.constructor as unknown as { registerAs(prefix: string): string }).registerAs('mfe'); const copy = doc.createElement('mfe-image-viewer'); copy.setAttribute('label', 'Second registration'); stage.append(copy); log(copy.tagName.toLowerCase()); });",
  },
);
