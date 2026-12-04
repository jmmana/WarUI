import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F08',
  title: 'Typed API and events',
  description:
    'Use generated property and callback types, including typed event details, in each wrapper and the native element.',
  apiName: 'WarDivider / CustomEvent<{ expanded: boolean }>',
  controls: [
    {
      name: 'event',
      label: 'Event detail',
      type: 'select',
      default: 'toggle',
      options: [
        { value: 'toggle', label: 'toggle' },
        { value: 'interaction', label: 'interaction' },
      ],
    },
  ],
  content: 'Adjust layout',
  attributes(v) {
    return [
      ['label', 'Adjust layout'],
      ['collapsible', true],
    ];
  },
  run(element, v) {
    return `selected: ${String(v['event'])}; event: divider-toggle`;
  },
});
