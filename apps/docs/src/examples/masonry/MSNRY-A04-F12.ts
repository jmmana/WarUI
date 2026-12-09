import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F12',
  'Coordinated multi-instance animation',
  'Masonries in the same animationGroup relayout together, so their motion starts at the same time.',
  {
    attributes: [
      ['animated', ''],
      ['animation-group', 'demo'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const other = demo.make({ 'animation-group': 'demo', animated: '' });
      other.append(demo.el('article', 'Other card', { 'data-key': 'x' }));
      button('Change columns', () => {
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
        log(`other relaid ${other.layoutCount} times`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst other = demo.make({ 'animation-group': 'demo', animated: '' });\nother.append(demo.el('article', 'Other card', { 'data-key': 'x' }));\nbutton('Change columns', () => { s.columns = s.columns === 3 ? 2 : 3; s.layout(); log(`other relaid ${other.layoutCount} times`); });",
  },
);
