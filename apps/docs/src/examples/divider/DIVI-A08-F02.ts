import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F02',
  title: 'React integration',
  description:
    'Use the generated React component with controlled state, event props, and an imperative ref.',
  apiName: 'WarDivider props / ref / onDividerToggle',
  controls: [
    {
      name: 'expanded',
      label: 'Controlled state',
      type: 'select',
      default: 'true',
      options: [
        { value: 'true', label: 'true' },
        { value: 'false', label: 'false' },
      ],
    },
  ],
  content: 'Details',
  configure(element, v) {
    (element as HTMLElement & { expanded?: boolean }).expanded =
      v.expanded === 'true';
  },
  attributes(v) {
    return [
      ['label', 'Details'],
      ['collapsible', true],
      ['expanded', 'true'],
    ];
  },
  run(element, v) {
    return `selected: ${String(v['expanded'])}; event: onDividerToggle`;
  },
});
