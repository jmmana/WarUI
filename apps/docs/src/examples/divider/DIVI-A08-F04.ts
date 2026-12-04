import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F04',
  title: 'Vue integration',
  description:
    'Bind wrapper props, listen to emitted events, and update custom content through the default slot.',
  apiName: 'WarDivider / props / slots / emits',
  controls: [
    {
      name: 'content',
      label: 'Slot content',
      type: 'select',
      default: 'Vue slot',
      options: [
        { value: 'Vue slot', label: 'Vue slot' },
        { value: 'Store value', label: 'Store value' },
        { value: 'Form label', label: 'Form label' },
      ],
    },
  ],
  content: 'Vue slot content',
  attributes(v) {
    return [];
  },
  run(element, v) {
    return `selected: ${String(v['content'])}; event: @divider-toggle`;
  },
});
