import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F06',
  'Shared element and morph transitions',
  'morphTo animates a card from the place and size of another element into its own place.',
  {
    attributes: [['animated', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const source = demo.el('div', 'Thumbnail', { 'data-source': '' });
      demo.stage.append(source);
      button('Morph card 3 from thumbnail', () => {
        s.morphTo(3, source);
        log('morph started');
      });
      s.addEventListener('war-morph', (e) => log(`morph ${e.detail.key}`));
    },
    code: "await s.updateComplete;\ns.layout();\nconst source = demo.el('div', 'Thumbnail', { 'data-source': '' });\ndemo.stage.append(source);\nbutton('Morph card 3 from thumbnail', () => { s.morphTo(3, source); log('morph started'); });\ns.addEventListener('war-morph', (e) => log(`morph ${e.detail.key}`));",
  },
);
