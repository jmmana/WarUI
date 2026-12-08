import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F03',
  'Shadow parts',
  'Restyle the panel and items from outside.',
  {
    setup: ({ menu, stage, el }) => {
      menu.classList.add('cont-parts');
      stage.append(
        el(
          'style',
          '.cont-parts::part(panel){border-width:3px} .cont-parts::part(item){font-weight:700}',
        ),
      );
    },
    code: "menu.classList.add('cont-parts');\nstage.append(el('style', '.cont-parts::part(panel){border-width:3px} .cont-parts::part(item){font-weight:700}'));",
  },
);
