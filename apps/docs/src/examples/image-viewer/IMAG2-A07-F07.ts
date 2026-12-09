import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F07',
  'Pointer-free alternatives',
  'Buttons and keys replace wheel, drag and swipe.',
  {
    setup: ({ s, stage, log, button }) => {
      const press = (key: string) => {
        s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(
          new KeyboardEvent('keydown', { key }),
        );
      };
      button('Plus key', () => {
        press('+');
        log(`zoom ${s.zoom}`);
      });
      button('Arrow pans', () => {
        press('ArrowRight');
        log(`x ${s.getView().x}`);
      });
    },
    code: "const press = (key: string) => { s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(new KeyboardEvent('keydown', { key })); };\nbutton('Plus key', () => { press('+'); log(`zoom ${s.zoom}`); });\nbutton('Arrow pans', () => { press('ArrowRight'); log(`x ${s.getView().x}`); });",
  },
);
