import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F03',
  'Focus management',
  'Focus stays on the image while images change.',
  {
    setup: async ({ s, stage, log, button }) => {
      const press = (key: string) => {
        s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(
          new KeyboardEvent('keydown', { key }),
        );
      };
      button('Focus and move', async () => {
        s.shadowRoot!.querySelector<HTMLElement>('[part=stage]')!.focus();
        press('ArrowRight');
        await s.updateComplete;
        log(`focused: ${s.shadowRoot!.activeElement?.getAttribute('part')}`);
      });
    },
    code: "const press = (key: string) => { s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(new KeyboardEvent('keydown', { key })); };\nbutton('Focus and move', async () => { s.shadowRoot!.querySelector<HTMLElement>('[part=stage]')!.focus(); press('ArrowRight'); await s.updateComplete; log(`focused: ${s.shadowRoot!.activeElement?.getAttribute('part')}`); });",
  },
);
