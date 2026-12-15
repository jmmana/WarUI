import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F08',
  'Colour scales and categorical palettes',
  'Named palettes, colour-blind safe options and custom colour lists colour the popover border; the report shows how readable the accent is.',
  {
    attributes: [
      ['accent-palette', 'okabe-ito'],
      ['content', 'Palette popover'],
    ],
    setup: ({ pop, stage, el, button, log }) => {
      const pick = el('select', '', {
        'aria-label': 'Palette',
      }) as HTMLSelectElement;
      for (const name of [
        'okabe-ito',
        'blues',
        'orange-blue',
        '#b91c1c, #15803d',
      ])
        pick.append(el('option', name, { value: name }));
      const report = async () => {
        const r = await pop.getPaletteReport();
        log(
          r
            ? `${r.kind}, colour-blind safe: ${r.colorBlindSafe}, accent ${r.accent} (${r.accentRatio}:1); the heading text also names the palette`
            : 'unknown palette',
        );
      };
      pick.addEventListener('change', () => {
        pop.accentPalette = pick.value;
        pop.heading = `Palette: ${pick.value}`;
        void report();
      });
      stage.append(pick);
      void report();
    },
    code: "pop.accentPalette = 'okabe-ito'; // or '#b91c1c, #15803d'\\nconsole.log(await pop.getPaletteReport());",
  },
);
