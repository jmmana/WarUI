import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F05', {
  title: 'Bidirectional text',
  text: 'Each label is isolated and detects its own direction.',
  props: {
    options: [
      { value: 'a', label: 'Plan (basic)' },
      { value: 'b', label: 'خطة (أساسية)' },
    ],
  },
});
