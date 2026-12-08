import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F09',
  'Highlight multiple elements',
  'Several targets are cut out at once under one card.',
  {
    setup: ({ s, stage, log, button, show }) => {
      const part = (name: string) =>
        stage.querySelector(`[data-part="${name}"]`)!;
      s.steps = [
        {
          title: 'Field and button',
          target: part('search'),
          targets: [part('save')],
        },
      ];
      show();
      button('Count holes', () => log(`${s.getGeometry().holes.length} holes`));
    },
    code: "const part = (name: string) => stage.querySelector(`[data-part=\"${name}\"]`)!;\ns.steps = [{ title: 'Field and button', target: part('search'), targets: [part('save')] }];\nshow();\nbutton('Count holes', () => log(`${s.getGeometry().holes.length} holes`));",
  },
);
