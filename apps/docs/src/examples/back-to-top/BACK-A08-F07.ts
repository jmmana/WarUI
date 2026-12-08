import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F07',
  title: 'Server-side rendering and hydration',
  description:
    'Render a stable accessible custom-element host on the server and start browser scrolling behavior after client upgrade.',
  apiName: 'custom element / SSR / hydration',
  controls: [
    frameworkControl('host', 'Server markup', 'static', [
      'static',
      'interactive',
    ]),
  ],
  attributes() {
    return [['label', 'Back to top']];
  },
  sources: {
    html: '<war-back-to-top label="Back to top" aria-label="Back to top"></war-back-to-top>\n<script type="module">\n  import \'@warlockcode/warui/components/back-to-top/war-back-to-top\';\n</script>',
    react:
      'const BackToTop = lazy(() => import(\'@warlockcode/warui-react\').then(m => ({ default: m.WarBackToTop })));\n\n<Suspense fallback={<button aria-label="Back to top">↑</button>}><BackToTop /></Suspense>',
    angular:
      "import('@warlockcode/warui-angular').then(({ WarBackToTop }) => loadComponent(WarBackToTop));",
    vue: "const WarBackToTop = defineAsyncComponent(() => import('@warlockcode/warui-vue'));",
    blazor: '<WarBackToTop Label="Back to top" />',
  },
  run(values) {
    return `host: ${String(values['host'])}`;
  },
});
