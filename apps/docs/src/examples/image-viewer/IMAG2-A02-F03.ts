import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F03',
  'Pan by drag and keys',
  'A zoomed image pans by dragging or with the arrow keys.',
  {
    setup: ({ s, stage, log, button }) => {
      const press = (key: string) => {
        s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(
          new KeyboardEvent('keydown', { key }),
        );
      };
      s.setView({ zoom: 3 });
      button('Arrow right', () => {
        press('ArrowRight');
        log(`x ${s.getView().x}`);
      });
      button('Arrow down', () => {
        press('ArrowDown');
        log(`y ${s.getView().y}`);
      });
    },
    code: "const press = (key: string) => { s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(new KeyboardEvent('keydown', { key })); };\ns.setView({ zoom: 3 });\nbutton('Arrow right', () => { press('ArrowRight'); log(`x ${s.getView().x}`); });\nbutton('Arrow down', () => { press('ArrowDown'); log(`y ${s.getView().y}`); });",
  },
);
