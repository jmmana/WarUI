import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F21',
  title: 'Opt-in performance instrumentation',
  description: 'Measure transitions from the lifecycle events.',
  expected: 'The open duration is logged only when enabled.',
  controls: [
    { name: 'data-measure', label: 'Measure', type: 'checkbox', default: true },
  ],
  setup: (drawer, log) => {
    if (!drawer.hasAttribute('data-measure')) return;
    let start = 0;
    drawer.addEventListener(
      'war-before-open',
      () => (start = performance.now()),
    );
    drawer.addEventListener('war-after-open', () =>
      log(`open took ${Math.round(performance.now() - start)}ms`),
    );
  },
});
