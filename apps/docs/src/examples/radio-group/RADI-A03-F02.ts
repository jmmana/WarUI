import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F02', {
  title: 'Grid and column layouts',
  text: 'Options form columns and arrows follow the grid.',
  props: { layout: 'grid', columns: 2 },
  setup({ element, button }) {
    button('Auto fit', () => {
      element.columns = element.columns ? 0 : 2;
    });
  },
});
