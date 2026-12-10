import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F02',
  'Enter transitions',
  'Items that join the grid fade or scale in; enter-animation selects the transition and none turns it off. Exit transitions are not implemented yet.',
  {
    attributes: [['animated', '']],
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      await s.updateComplete;
      s.layout();
      let n = 100;
      for (const mode of ['fade', 'scale', 'none'] as const)
        button(`Add card (${mode})`, () => {
          s.enterAnimation = mode;
          const card = el('article', `Card ${++n}`, {
            'data-key': String(n),
            'aria-label': `Card ${n}`,
          });
          card.style.minBlockSize = '90px';
          s.append(card);
          log(`added card ${n} with enter-animation=${mode}`);
        });
    },
    code: "s.enterAnimation = 'scale';\ns.append(card); // the new card scales in",
  },
);
