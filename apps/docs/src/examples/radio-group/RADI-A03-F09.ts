import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A03-F09', {
  title: 'Equal-height and alignment control',
  text: 'Cards share one height and content can be centred.',
  props: { variant: 'card', equalHeight: true, alignItems: 'center' },
});
