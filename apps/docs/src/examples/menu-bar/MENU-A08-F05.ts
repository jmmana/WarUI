import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A08-F05',
  'Exposed parts',
  'Style the bar and items from outside.',
  {
    setup: ({ bar, stage, el }) => {
      bar.classList.add('menu-parts');
      stage.append(
        el(
          'style',
          '.menu-parts::part(bar){justify-content:center} .menu-parts::part(item){text-transform:uppercase}',
        ),
      );
    },
    code: "bar.classList.add('menu-parts');\nstage.append(el('style', '.menu-parts::part(bar){justify-content:center} .menu-parts::part(item){text-transform:uppercase}'));",
  },
);
