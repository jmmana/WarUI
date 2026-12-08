import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F12', {
  title: 'Vertical and complex scripts',
  text: 'Vertical writing and taller lines for complex scripts.',
  props: {
    writingMode: 'vertical-rl',
    options: [
      { value: 'a', label: '標準' },
      { value: 'b', label: '特急' },
    ],
  },
  setup({ element }) {
    element.style.setProperty('--war-radio-group-line-height', '2');
  },
});
