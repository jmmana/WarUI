import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F06',
  'State attributes for styling',
  'State is reflected as attributes that CSS can select.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          'war-image-comparer[swapped] { outline: 2px solid #0f766e }',
        ),
      );
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
      });
      button('Read attributes', async () => {
        await s.updateComplete;
        log([...s.attributes].map((a) => a.name).join(' '));
      });
    },
    code: "stage.append(el('style', 'war-image-comparer[swapped] { outline: 2px solid #0f766e }'));\nbutton('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });\nbutton('Read attributes', async () => { await s.updateComplete; log([...s.attributes].map((a) => a.name).join(' ')); });",
  },
);
