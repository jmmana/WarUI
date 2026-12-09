import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F12',
  'Reference states and diagnostics',
  'A gallery renders every step inline for screenshots; diagnostics() stays local.',
  {
    setup: ({ s, stage, el, button }) => {
      const gallery = el('div');
      const out = el('pre');
      stage.append(gallery, out);
      button('Show gallery', () => {
        gallery.replaceChildren(
          ...['light', 'dark'].flatMap((theme) =>
            s.steps.map((step) => {
              const card = s.ownerDocument.createElement('war-tour');
              card.setAttribute('data-war-theme', theme);
              card.mode = 'inline';
              card.steps = [step];
              card.opened = true;
              return card;
            }),
          ),
        );
      });
      button('Diagnostics', () => {
        out.textContent = JSON.stringify(s.diagnostics(), null, 1);
      });
    },
    code: "for (const step of tour.steps) {\n  const card = document.createElement('war-tour');\n  card.mode = 'inline';\n  card.steps = [step];\n  card.opened = true;\n  gallery.append(card);\n}\nconsole.log(tour.diagnostics());",
  },
);
