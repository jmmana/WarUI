import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F06',
  'State attributes for styling',
  'Reflects state on the elements, such as hovered, selected, focused, disabled, loading and empty, so styles react without scripts. The set is documented and stable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const kit = () => s.shadowRoot!.querySelector<HTMLElement>('.kit')!;
      button('Read state attributes', () =>
        log({
          theme: kit().dataset.theme,
          motion: kit().dataset.motion,
          forced: kit().dataset.forced,
          touch: kit().dataset.touch,
          density: s.density,
        }),
      );
      button('Dark', async () => {
        s.theme = 'dark';
        await s.updateComplete;
        log('data-theme=' + kit().dataset.theme);
      });
    },
    code: "const kit = () => s.shadowRoot!.querySelector<HTMLElement>('.kit')!;\nbutton('Read state attributes', () => log({ theme: kit().dataset.theme, motion: kit().dataset.motion, forced: kit().dataset.forced, touch: kit().dataset.touch, density: s.density }));\nbutton('Dark', async () => { s.theme = 'dark'; await s.updateComplete; log('data-theme=' + kit().dataset.theme); });",
  },
);
