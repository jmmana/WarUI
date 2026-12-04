import {
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';
import { dividerSharedObserverCount } from '@warlockcode/warui';

export default reliabilityExample(
  'DIVI-A09-F05',
  'Many instances on one page',
  'Many dividers share one observer and build their item list only when visible. Metrics show the cost per instance.',
  'lazyParts / sharedObservers',
  'Lazy parts keep accessibility intact: every divider keeps its separator role and name before its list is built.',
  [slider('count', 'Instances', 200, 1, 2000)],
  (target, { count }) => {
    const grid = target.ownerDocument.createElement('div');
    target.append(grid);
    const output = panel(target, 'Metrics');
    const started = performance.now();
    const views = Array.from({ length: Number(count) }, (_, at) =>
      mountDivider(grid, {
        label: `Divider ${at + 1}`,
        lazyParts: true,
        minSize: 120,
        items: ['A', 'B', 'C'],
      }),
    );
    const took = performance.now() - started;
    output.value = `${views.length} instances, ${(took / views.length).toFixed(3)} ms each, shared observers: ${dividerSharedObserverCount()}`;
  },
  '<war-divider label="Section" lazy-parts></war-divider>',
);
