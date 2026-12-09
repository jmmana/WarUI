import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F21',
  title: 'Mode-change events and layout metrics API',
  description: 'metrics reports mode, placement and size.',
  expected: 'Metrics are logged after opening.',
  inside: [['Log metrics', (d, log) => log(JSON.stringify(d.metrics))]],
});
