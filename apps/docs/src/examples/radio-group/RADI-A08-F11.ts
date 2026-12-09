import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F11', {
  title: 'Scoped theming and inheritance',
  text: 'The nearest data-theme wins without touching the rest of the page.',
  props: { value: 'team' },
  setup({ element, button }) {
    const region = element.ownerDocument.createElement('div');
    element.before(region);
    region.append(element);
    for (const theme of ['light', 'dark'] as const)
      button(theme, () => {
        region.dataset.theme = theme;
      });
  },
});
