import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F07',
  title: 'Server rendering and hydration',
  description:
    'Render accessible light-DOM content before enhancement and keep the same label after client registration.',
  apiName: 'SSR markup / client module',
  controls: [
    {
      name: 'mode',
      label: 'Render phase',
      type: 'select',
      default: 'server',
      options: [
        { value: 'server', label: 'server' },
        { value: 'hydrated', label: 'hydrated' },
      ],
    },
  ],
  content: 'Dashboard',
  attributes(v) {
    return [['label', 'Dashboard']];
  },
  extra(doc) {
    const server = doc.createElement('div');
    server.setAttribute('role', 'separator');
    server.setAttribute('aria-label', 'Dashboard');
    server.textContent = 'Server rendered accessible divider';
    return server;
  },
  run(element, v) {
    return `selected: ${String(v['mode'])}; event: war-divider-interaction`;
  },
});
