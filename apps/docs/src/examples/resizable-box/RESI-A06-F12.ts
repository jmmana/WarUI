import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F12',
  'Unstyled / custom-skinned pass-through mode (`unstyled="true"`)',
  'Allows opting out of default surface/border/handle visual skins (`unstyled="true"`, default `false`) while preserving resize calculations, bounds, keyboard/pointer handle operation, and `war-resize` /',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Unstyled', async () => {
        s.unstyled = true;
        await s.updateComplete;
        log('no border, background or radius from the component');
      });
      button('Styled', () => {
        s.unstyled = false;
      });
    },
    code: "button('Unstyled', async () => { s.unstyled = true; await s.updateComplete; log('no border, background or radius from the component'); });\nbutton('Styled', () => { s.unstyled = false; });",
  },
);
