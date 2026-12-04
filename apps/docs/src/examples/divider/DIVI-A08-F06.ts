import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F06',
  title: 'Forms and state integration',
  description:
    'Connect the public value and expanded state to form or store state; reset and external updates stay explicit.',
  apiName: 'controlled value / reset / external update',
  controls: [
    {
      name: 'expanded',
      label: 'Form state',
      type: 'select',
      default: 'false',
      options: [
        { value: 'false', label: 'false' },
        { value: 'true', label: 'true' },
      ],
    },
  ],
  content: 'Account section',
  configure(element, v) {
    (element as HTMLElement & { expanded?: boolean }).expanded =
      v.expanded === 'true';
  },
  attributes(v) {
    return [
      ['label', 'Account section'],
      ['collapsible', true],
      ['expanded', 'true'],
    ];
  },
  run(element, v) {
    return `selected: ${String(v['expanded'])}; event: war-divider-toggle`;
  },
});
