import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F01',
  title: 'Plain JavaScript usage',
  description:
    'Use the element from markup or a module without a framework build. Attribute and property changes are observable, and standard DOM events bubble.',
  apiName: '<war-divider> / addEventListener',
  controls: [
    {
      name: 'orientation',
      label: 'Orientation',
      type: 'select',
      default: 'horizontal',
      options: [
        { value: 'horizontal', label: 'horizontal' },
        { value: 'vertical', label: 'vertical' },
      ],
    },
  ],
  content: 'Chapter',
  attributes(v) {
    return [['orientation', String(v.orientation)]];
  },
  run(element, v) {
    return `selected: ${String(v['orientation'])}; event: war-divider-interaction`;
  },
});
