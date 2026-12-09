import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F09',
  'Multi-instance namespacing',
  'Two selects share the namespace "dash"; each keeps its own entry.',
  {
    attributes: [['label', 'Chart']],
    options: ['Bar', 'Line', 'Pie'],
    props: { persistNamespace: 'dash', persistKey: 'war-docs-chart' },
    state: () =>
      ['dash:war-docs-chart', 'dash:war-docs-range']
        .map((key) => `${key} = ${localStorage.getItem(key) ?? 'nothing'}`)
        .join(' | '),
    actions: { Refresh: () => undefined },
    setup(element, target) {
      const second = target.ownerDocument.createElement('war-select');
      Object.assign(second, {
        label: 'Range',
        options: ['Day', 'Week', 'Month'],
        persistNamespace: 'dash',
        persistKey: 'war-docs-range',
      });
      element.after(second);
    },
  },
);
