import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F02', {
  title: 'Colour swatch options',
  text: 'Swatches select a colour and keep its name readable.',
  props: {
    variant: 'swatch',
    options: [
      { value: 'p', label: 'Primary', color: 'var(--war-color-primary)' },
      { value: 's', label: 'Success', color: 'var(--war-color-success)' },
      { value: 'd', label: 'Danger', color: 'var(--war-color-danger)' },
    ],
  },
});
