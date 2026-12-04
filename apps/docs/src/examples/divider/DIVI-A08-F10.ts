import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F10',
  title: 'Portals and micro-frontends',
  description:
    'Place instances from independent app sections side by side; shadow-scoped styles and instance state stay isolated.',
  apiName: 'customElements / shadow-scoped styles',
  controls: [
    {
      name: 'app',
      label: 'Micro-frontend',
      type: 'select',
      default: 'A',
      options: [
        { value: 'A', label: 'A' },
        { value: 'B', label: 'B' },
      ],
    },
  ],
  content: 'Application',
  attributes(v) {
    return [
      ['label', v.app === 'A' ? 'Application A' : 'Application B'],
      ['tone', v.app === 'A' ? 'primary' : 'info'],
    ];
  },
  extraDirection: 'row',
  extra(doc, v) {
    const second = doc.createElement('war-divider') as HTMLElement & {
      label?: string;
      tone?: string;
    };
    second.label = `Application ${v.app === 'A' ? 'B' : 'A'}`;
    second.tone = v.app === 'A' ? 'info' : 'primary';
    return second;
  },
  run(element, v) {
    return `selected: ${String(v['app'])}; event: war-divider-interaction`;
  },
});
