import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F03',
  title: 'Angular integration',
  description:
    'Use the standalone wrapper inputs, outputs, projected content, and OnPush or zoneless change detection.',
  apiName: 'WarDivider / inputs / outputs',
  controls: [
    {
      name: 'value',
      label: 'Splitter value',
      type: 'select',
      default: '50',
      options: [
        { value: '25', label: '25' },
        { value: '50', label: '50' },
        { value: '75', label: '75' },
      ],
    },
  ],
  content: 'Split pane',
  attributes(v) {
    return [
      ['resizable', true],
      ['value', String(v.value)],
    ];
  },
  run(element, v) {
    return `selected: ${String(v['value'])}; event: dividerToggle`;
  },
});
