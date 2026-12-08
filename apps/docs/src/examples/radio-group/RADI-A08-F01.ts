import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F01', {
  title: 'Design tokens',
  text: 'Spacing, size and colours come from CSS custom properties.',
  setup({ element, button }) {
    button('Widen the gap', () => {
      element.style.setProperty('--war-radio-group-gap', '2rem');
    });
    button('Token names', async () =>
      Object.keys(await element.exportTokens()),
    );
  },
});
