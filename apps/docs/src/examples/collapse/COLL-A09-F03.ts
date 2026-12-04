import {
  reliabilityExample,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';
import { check } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F03',
  'Incremental updates and animation',
  'Feed rows at a chosen rate. Existing elements are reused and only changed rows update. Pause stops the work.',
  [
    slider('rate', 'Updates per second', 2, 1, 20),
    check('animate', 'Animate', true),
  ],
  async (target, { rate, animate }) => {
    await import('@warlockcode/warui/components/collapse/war-collapse');
    const { CollapseFeed } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    target.append(host);
    const feed = new CollapseFeed(host, { animate: animate === true });
    const output = panel(target, 'Feed totals');
    let tick = 0;
    const draw = () => {
      tick += 1;
      const rows = Array.from({ length: 5 }, (_, at) => ({
        id: `row-${at}`,
        label: `Row ${at}`,
        content: at === tick % 5 ? `Changed at ${tick}` : `Stable ${at}`,
      }));
      feed.update(rows);
      const { created, updated, unchanged } = feed.totals;
      output.value = `${feed.paused ? 'Paused. ' : ''}created ${created}, updated ${updated}, unchanged ${unchanged}`;
    };
    draw();
    const timer = setInterval(
      () => {
        if (!host.isConnected) clearInterval(timer);
        else draw();
      },
      1000 / Number(rate),
    );
    const pause = doc.createElement('button');
    pause.type = 'button';
    pause.textContent = 'Pause or resume';
    pause.onclick = () => {
      if (feed.paused) feed.resume();
      else feed.pause();
    };
    target.append(pause);
  },
  'const feed = new CollapseFeed(container, { animate: true });\nfeed.update(rows); // reuses elements by id\nfeed.pause();',
);
