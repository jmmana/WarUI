import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F10',
  'Reduced motion',
  'Reduced motion removes transitions, from the system setting or the motion property.',
  {
    setup: async ({ s, log, button }) => {
      button('Reduce motion', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        log(
          `motion ${s.shadowRoot!.querySelector('.kit')!.getAttribute('data-motion')}`,
        );
      });
    },
    code: "button('Reduce motion', async () => { s.motion = 'reduce'; await s.updateComplete; log(`motion ${s.shadowRoot!.querySelector('.kit')!.getAttribute('data-motion')}`); });",
  },
);
