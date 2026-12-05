import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F07',
    title: 'Multiple instances',
    description: 'Track independent scroll regions on the same page.',
    expectedBehavior: 'Each button responds only to its own scroll region.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const first = backToTopDemo(doc, [['threshold', '40'], ['tooltip', 'First panel']], 12);
      const second = backToTopDemo(doc, [['threshold', '40'], ['tooltip', 'Second panel']], 12);
      first.panel.setAttribute('aria-label', 'First scroll region');
      second.panel.setAttribute('aria-label', 'Second scroll region');
      target.append(first.root, second.root);
    },
  },
  (frame) => backToTopSource(frame, '', [['threshold', '40'], ['tooltip', 'Independent instance']]),
);
