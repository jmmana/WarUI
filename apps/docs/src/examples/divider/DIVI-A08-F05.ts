import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F05',
  title: 'Blazor integration',
  description:
    'Bind typed parameters and callbacks, provide RenderFragments, and serialize values through generated interop.',
  apiName: 'WarDivider / EventCallback / RenderFragment',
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
  content: 'Blazor split pane',
  attributes(v) {
    return [
      ['resizable', true],
      ['value', String(v.value)],
    ];
  },
  run(element, v) {
    return `selected: ${String(v['value'])}; event: OnDividerToggle`;
  },
});
