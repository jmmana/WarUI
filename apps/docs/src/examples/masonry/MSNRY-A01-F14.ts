import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F14',
  'Empty state and placeholder slots',
  'When the masonry contains no items, a designated empty-state slot or template is displayed, centred or stretched according to configuration.',
  {
    setup: async (demo) => {
      const { s, log, button, show } = demo;
      await s.updateComplete;
      const cards = [...s.children];
      button('Remove all items', async () => {
        for (const c of cards) c.remove();
        await s.updateComplete;
        log(
          'empty: ' +
            (s.shadowRoot!.querySelector('[part=empty]')
              ? 'placeholder shown'
              : 'none'),
        );
      });
      button('Restore items', () => {
        s.append(...cards);
        s.layout();
      });
      s.emptyContent = 'Nothing to show yet';
    },
    code: "await s.updateComplete;\nconst cards = [...s.children];\nbutton('Remove all items', async () => { for (const c of cards) c.remove(); await s.updateComplete; log('empty: ' + (s.shadowRoot!.querySelector('[part=empty]') ? 'placeholder shown' : 'none')); });\nbutton('Restore items', () => { s.append(...cards); s.layout(); });\ns.emptyContent = 'Nothing to show yet';",
  },
);
