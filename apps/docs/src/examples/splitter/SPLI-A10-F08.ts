import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F08',
  'Typed API and events',
  'Typed properties, methods and event details.',
  {
    setup: ({ s, log, button }) => {
      const layout: import('@warlockcode/warui').WarSplitterLayout =
        s.getLayout();
      log(Object.keys(layout).join(', '));
      s.addEventListener('war-resize', (event) => {
        const detail = (
          event as CustomEvent<{ pixels: number[]; cause: string }>
        ).detail;
        log(`${detail.cause}: ${detail.pixels.join('|')}`);
      });
      button('Move', () => {
        s.nudge(0, 30);
      });
    },
    code: "const layout: import('@warlockcode/warui').WarSplitterLayout = s.getLayout();\nlog(Object.keys(layout).join(', '));\ns.addEventListener('war-resize', (event) => { const detail = (event as CustomEvent<{ pixels: number[]; cause: string }>).detail; log(`${detail.cause}: ${detail.pixels.join('|')}`); });\nbutton('Move', () => { s.nudge(0, 30); });",
  },
);
