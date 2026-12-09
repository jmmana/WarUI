import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F08',
  'Colour scales and categorical palettes',
  'Colour-blind safe categorical, sequential and diverging palettes can be previewed.',
  {
    setup: ({ s, stage, button, el }) => {
      const preview = el('div');
      stage.append(preview);
      for (const palette of ['okabe-ito', 'blues', 'orange-blue'])
        button(palette, () => {
          s.palette = palette;
          preview.replaceChildren(
            ...s.swatches(6).map((color) => {
              const chip = el('span', color);
              chip.style.cssText = `border-block-end:1rem solid ${color};margin-inline-end:.5rem;display:inline-block`;
              return chip;
            }),
          );
        });
    },
    code: "const preview = el('div');\nstage.append(preview);\nfor (const palette of ['okabe-ito', 'blues', 'orange-blue']) button(palette, () => { s.palette = palette; preview.replaceChildren(...s.swatches(6).map((color) => { const chip = el('span', color); chip.style.cssText = `border-block-end:1rem solid ${color};margin-inline-end:.5rem;display:inline-block`; return chip; })); });",
  },
);
