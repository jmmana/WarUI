import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F06',
  'State attributes for styling',
  'State is reflected as attributes that CSS can select.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          'war-image-viewer[index="1"] { outline: 2px solid #0f766e }',
        ),
      );
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
      button('Read attributes', async () => {
        await s.updateComplete;
        log([...s.attributes].map((a) => a.name).join(' '));
      });
    },
    code: "stage.append(el('style', 'war-image-viewer[index=\"1\"] { outline: 2px solid #0f766e }'));\nbutton('Next image', () => { s.loop = true; s.next(); });\nbutton('Read attributes', async () => { await s.updateComplete; log([...s.attributes].map((a) => a.name).join(' ')); });",
  },
);
