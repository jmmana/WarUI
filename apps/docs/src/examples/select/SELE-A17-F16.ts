import { selectLayerCss } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F16',
  'Cascade layers for predictable specificity',
  'Theme CSS wrapped in war layers so plain selectors win.',
  {
    attributes: [['label', 'Cascade layers for predictable specificity']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      selectLayerCss('.war-select{border-color:inherit}', 'war.theme'),
  },
);
