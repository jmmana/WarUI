import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F02',
  title: 'React integration',
  description:
    'Use the generated React wrapper with typed props, an imperative ref, and event callbacks in a React component.',
  apiName: 'WarBackToTopProps / ref / onScrollEnd',
  controls: [
    frameworkControl('behavior', 'Scroll behavior', 'smooth', [
      'smooth',
      'auto',
    ]),
  ],
  attributes(values) {
    return [['scroll-behavior', String(values['behavior'])]];
  },
  run(values) {
    return `scroll behavior: ${String(values['behavior'])}`;
  },
});
