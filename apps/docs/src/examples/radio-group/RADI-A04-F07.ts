import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F07', {
  title: 'Preview panel for the choice',
  text: 'A panel previews the chosen option.',
  props: {
    preview: true,
    previewTemplate: (option) => `You will see the ${option.label} dashboard`,
  },
});
