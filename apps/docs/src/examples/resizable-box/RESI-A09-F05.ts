import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F05',
  'Deterministic testing hooks (`data-war-*` attributes & `WarUITestMode`)',
  'Exposes semantic host attributes (`data-war-resizing`, `data-war-variant`, `data-war-density`, `data-war-disabled`) and supports `WarUITestMode` (`0ms` transitions and deterministic synchronous helper',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Read the attributes', async () => {
        await s.updateComplete;
        log(
          `variant=${s.getAttribute('data-war-variant')} handles=${s.getAttribute('data-war-handles')} resizing=${s.hasAttribute('data-war-resizing')}`,
        );
      });
      button('Change and read', async () => {
        s.variant = 'card';
        s.handles = 'all';
        await s.updateComplete;
        log(
          `variant=${s.getAttribute('data-war-variant')} handles=${s.getAttribute('data-war-handles')}`,
        );
      });
    },
    code: "button('Read the attributes', async () => { await s.updateComplete; log(`variant=${s.getAttribute('data-war-variant')} handles=${s.getAttribute('data-war-handles')} resizing=${s.hasAttribute('data-war-resizing')}`); });\nbutton('Change and read', async () => { s.variant = 'card'; s.handles = 'all'; await s.updateComplete; log(`variant=${s.getAttribute('data-war-variant')} handles=${s.getAttribute('data-war-handles')}`); });",
  },
);
