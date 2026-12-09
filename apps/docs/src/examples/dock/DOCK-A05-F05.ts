import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A05-F05',
  'Z-order and bring to front',
  'Pressing a floating panel raises it above the others.',
  {
    setup: ({ s, log, button }) => {
      s.float('search', { x: 20, y: 20, width: 260, height: 160 });
      s.float('console', { x: 90, y: 70, width: 260, height: 160 });
      button('Read order', () =>
        log(
          JSON.stringify(
            s
              .getLayout()
              ?.['floating']?.map?.((w: { id: string; zIndex: number }) => [
                w.id,
                w.zIndex,
              ]),
          ),
        ),
      );
    },
    code: "s.float('search', { x: 20, y: 20, width: 260, height: 160 });\ns.float('console', { x: 90, y: 70, width: 260, height: 160 });\nbutton('Read order', () => log(JSON.stringify(s.getLayout()?.['floating']?.map?.((w: { id: string; zIndex: number }) => [w.id, w.zIndex]))));",
  },
);
