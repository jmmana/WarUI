import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F06', {
  title: 'Compact and dense modes',
  text: 'Density changes spacing through tokens.',
  setup({ element, button }) {
    for (const density of ['compact', 'comfortable', 'spacious'] as const)
      button(density, () => {
        element.density = density;
      });
  },
});
