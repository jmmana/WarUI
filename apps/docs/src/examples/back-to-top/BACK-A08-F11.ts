import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F11',
  title: 'Lazy loading and bundlers',
  description:
    'Load the custom element on demand with an ESM import so routes that do not use it avoid the component code.',
  apiName: 'import() / ESM / CDN',
  controls: [
    frameworkControl('loading', 'Load strategy', 'on demand', [
      'on demand',
      'eager',
    ]),
  ],
  attributes() {
    return [];
  },
  sources: {
    html: "const { defineCustomElements } = await import('@warlockcode/warui');\ndefineCustomElements();\ndocument.body.append(document.createElement('war-back-to-top'));",
    react: "const { WarBackToTop } = await import('@warlockcode/warui-react');",
    angular:
      "const { WarBackToTop } = await import('@warlockcode/warui-angular');",
    vue: "const { default: WarBackToTop } = await import('@warlockcode/warui-vue');",
    blazor: 'Lazy-load the route assembly that contains <WarBackToTop />.',
  },
  run(values) {
    return `loading: ${String(values['loading'])}`;
  },
});
