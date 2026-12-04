import {
  button,
  check,
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';
import { DividerFeed } from '@warlockcode/warui';

export default reliabilityExample(
  'DIVI-A09-F03',
  'Incremental updates and animation',
  'A feed updates at the chosen rate. Existing elements are reused, only changed rows update, animation can be switched off and pausing stops the work.',
  'updateItems() / animateUpdates / pause()',
  'Animation follows the motion preference; with animate-updates off the divider is static.',
  [slider('rows', 'Rows', 5, 1, 50), check('animate', 'Animation', true)],
  (target, { rows, animate }) => {
    const host = target.ownerDocument.createElement('div');
    target.append(host);
    const feed = new DividerFeed(host, { animate: animate === true });
    const output = panel(target, 'Feed totals');
    let tick = 0;
    const push = () => {
      tick += 1;
      const list = Array.from({ length: Number(rows) }, (_, at) => ({
        id: `r${at}`,
        label: at === tick % Number(rows) ? `Row ${at} v${tick}` : `Row ${at}`,
      }));
      const stats = feed.update(list);
      output.value = `created ${feed.totals.created}, updated ${feed.totals.updated}, unchanged ${feed.totals.unchanged}\nlast tick: ${JSON.stringify(stats)}${feed.paused ? ' (paused)' : ''}`;
    };
    push();
    button(target, 'Push update', push);
    button(target, 'Pause', () => feed.pause());
    button(target, 'Resume', () => {
      feed.resume();
      push();
    });
    const single = mountDivider(target, { animateUpdates: animate === true });
    void single;
  },
  '<war-divider animate-updates></war-divider>\n<script>const d = document.querySelector("war-divider"); d.pause(); d.updateItems(["A"]); d.resume();</script>',
);
