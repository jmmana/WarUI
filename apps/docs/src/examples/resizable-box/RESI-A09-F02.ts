import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F02',
  'Shared stylesheet across instances',
  'Every box adopts the same constructable stylesheet; the counter shows how many distinct sheets 12 boxes use.',
  {
    setup: ({ stage, doc, log, button }) => {
      button('Render 12 boxes', () => {
        const started = performance.now();
        const boxes = Array.from({ length: 12 }, () => {
          const box = doc.createElement('war-resizable-box');
          stage.append(box);
          return box;
        });
        const sheets = new Set(
          boxes.flatMap((box) => [
            ...(box.shadowRoot?.adoptedStyleSheets ?? []),
          ]),
        );
        log(
          `${boxes.length} boxes, ${sheets.size} shared CSSStyleSheet, ${Math.round(performance.now() - started)} ms`,
        );
        for (const box of boxes) box.remove();
      });
    },
    code: 'const sheets = new Set(boxes.flatMap((box) => [...box.shadowRoot.adoptedStyleSheets]));',
  },
);
