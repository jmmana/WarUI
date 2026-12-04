import {
  reliabilityExample,
  native,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';

export default reliabilityExample(
  'COLL-A09-F05',
  'Many instances on one page',
  'Create many panels. They share one observer and build their heavy parts only when visible.',
  [slider('count', 'Instances', 200, 1, 2000)],
  async (target, { count }) => {
    const { sharedObserverCount } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const grid = target.ownerDocument.createElement('div');
    const started = performance.now();
    target.append(grid);
    for (let at = 0; at < Number(count); at += 1) {
      const view = await native(grid, `Instance ${at + 1}`);
      view.lazyParts = true;
    }
    const total = performance.now() - started;
    panel(target, 'Metrics').value =
      `${Number(count)} instances, ${(total / Number(count)).toFixed(2)} ms each, ${sharedObserverCount()} shared observers`;
  },
  '<war-collapse label="Card" lazy-parts></war-collapse>',
);
