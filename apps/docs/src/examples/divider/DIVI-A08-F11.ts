import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F11',
  title: 'Lazy loading and bundlers',
  description:
    'Dynamically import the component entry when needed; unused component modules remain tree-shakeable.',
  apiName: 'import() / package exports / sideEffects',
  controls: [
    {
      name: 'load',
      label: 'Loading',
      type: 'select',
      default: 'lazy',
      options: [
        { value: 'lazy', label: 'lazy' },
        { value: 'loaded', label: 'loaded' },
      ],
    },
  ],
  content: 'Lazy section',
  attributes(v) {
    return [['label', 'Lazy section']];
  },
  run(element, v) {
    return `selected: ${String(v['load'])}; event: war-divider-interaction`;
  },
});
