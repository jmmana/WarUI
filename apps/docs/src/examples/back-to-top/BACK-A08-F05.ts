import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F05',
  title: 'Blazor integration',
  description:
    'Bind wrapper parameters, render fragments, callbacks, and culture-aware rendering across Blazor hosting modes.',
  apiName: 'WarBackToTop / EventCallback / RenderFragment',
  controls: [
    frameworkControl('rendering', 'Rendering mode', 'Server', [
      'Server',
      'WebAssembly',
      'Static',
    ]),
  ],
  attributes() {
    return [['label', 'Back to top']];
  },
  run(values) {
    return `rendering: ${String(values['rendering'])}`;
  },
});
