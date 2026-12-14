import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F17',
  title: 'Cascade layers for override-without-!important',
  description: 'Library styles live in layers, so your plain CSS wins.',
  expectedBehavior:
    'A single low-specificity ::part rule recolours the toast without !important.',

  code: '@layer warui.reset, warui.structural, warui.theme, warui.components;\nwar-toaster::part(toast) { border-radius: 0; }',
  run({ toast, button, log, region }) {
    const sheet = new CSSStyleSheet();
    let on = false;
    button('Show toast', () => toast('Layered styles', { duration: 0 }));
    button('Toggle my CSS', () => {
      on = !on;
      sheet.replaceSync(
        on
          ? 'war-toaster::part(toast) { border-radius: 0; outline: 2px solid var(--war-color-primary); }'
          : '',
      );
      const doc = region.ownerDocument;
      doc.adoptedStyleSheets = on
        ? [...doc.adoptedStyleSheets, sheet]
        : doc.adoptedStyleSheets.filter((s) => s !== sheet);
      log(on ? 'author CSS added (no !important)' : 'author CSS removed');
    });
  },
});
