import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F10',
  'Embedding in empty states and cards',
  'In inline mode the card sits inside an empty state with the same steps and controls.',
  {
    setup: ({ s, stage, el }) => {
      const card = el('section');
      card.style.cssText = 'border:1px dashed;padding:1rem';
      card.append(el('p', 'No projects yet.'), s);
      stage.append(card);
      s.mode = 'inline';
      s.start();
    },
    code: "const card = el('section');\ncard.style.cssText = 'border:1px dashed;padding:1rem';\ncard.append(el('p', 'No projects yet.'), s);\nstage.append(card);\ns.mode = 'inline';\ns.start();",
  },
);
