import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A05-F07',
  'Structural and text change detection',
  'Boxes mark parts that were added, removed or moved, and a word diff shows text changes given by the host; everything is detected locally.',
  {
    setup: ({ s, button, log }) => {
      s.beforeSrc = blocksPicture();
      s.afterSrc = blocksPicture({ moveBlock: true, extra: true, drop: true });
      s.label = 'Layout before and after';
      s.position = 100;
      s.beforeText = 'Invoice total 10 USD due Friday';
      s.afterText = 'Invoice total 12 USD paid Friday';
      s.detect = 'structural';
      button('Detect changes', async () => {
        const changes = await s.detectChanges();
        log(changes.map((c) => c.kind).join(', ') || 'no changes');
      });
      button('Text diff', () =>
        log(
          s
            .textDiff()
            .map((c) => `${c.kind}: ${c.text}`)
            .join(' | '),
        ),
      );
    },
    code: "s.detect = 'structural'; const changes = await s.detectChanges(); // [{ kind, x, y, width, height }]\ns.textDiff(); // word changes of beforeText and afterText",
  },
);
