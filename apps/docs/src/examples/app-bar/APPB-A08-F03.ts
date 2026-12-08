import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A08-F03',
'Shadow parts',
'Restyle brand and inner from outside.',
{ setup: ({ bar, stage, el }) => {
bar.classList.add('appb-parts');
stage.append(el('style', '.appb-parts::part(brand){text-transform:uppercase} .appb-parts::part(inner){border-block-end:3px dashed}'));
},
code: 'bar.classList.add(\'appb-parts\');\nstage.append(el(\'style\', \'.appb-parts::part(brand){text-transform:uppercase} .appb-parts::part(inner){border-block-end:3px dashed}\'));' },
);
