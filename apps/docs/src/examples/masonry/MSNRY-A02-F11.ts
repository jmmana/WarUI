import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F11',
  'Item removal animation coordination',
  'removalStrategy plays an exit animation before the item leaves and the layout closes the gap.',
  {
    attributes: [
      ['animated', ''],
      ['removal-strategy', 'collapse'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.addEventListener('war-item-remove', (e) =>
        log(`removing ${e.detail.key} (${e.detail.strategy})`),
      );
      button('Remove card 2', () => s.removeItem(2));
      button('Remove card 5', () => s.removeItem(5));
      button('Use fade', () => {
        s.removalStrategy = 'fade';
      });
    },
    code: "await s.updateComplete;\ns.layout();\ns.addEventListener('war-item-remove', (e) => log(`removing ${e.detail.key} (${e.detail.strategy})`));\nbutton('Remove card 2', () => s.removeItem(2));\nbutton('Remove card 5', () => s.removeItem(5));\nbutton('Use fade', () => { s.removalStrategy = 'fade'; });",
  },
);
