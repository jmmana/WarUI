import { selectDemo, type SelectElement } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F26',
  'Memory and leak regression stress demo',
  'Mount, open, filter and destroy selects repeatedly; the counters show nothing is left behind.',
  {
    attributes: [['label', 'Stress target']],
    options: Array.from({ length: 2000 }, (_, i) => `Option ${i}`),
    events: ['ready', 'open', 'destroy'],
    actions: {
      'cycle x50': (el) => {
        const host = el.parentElement;
        if (!host) return;
        for (let i = 0; i < 50; i++) {
          const probe = document.createElement('war-select') as SelectElement;
          host.append(probe);
          probe.show();
          probe.search('1');
          probe.remove();
        }
      },
    },
    state: () => `nodes: ${document.querySelectorAll('war-select').length}`,
  },
);
