import {
  renderTextAreaHtml,
} from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F07',
    title: 'Server-side rendering and hydration',
    description:
      'Produces deterministic, locale-consistent SSR markup with `renderTextAreaHtml()` and an accessible static `<textarea>` fallback that upgrades cleanly on the client without mismatch.',
    expectedBehavior:
      'Switching locale produces matching server HTML and client-hydrated DOM without duplicate controls.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'es', 'ar'])],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const loc = String(locale);
      const dir = loc === 'ar' ? 'rtl' : 'ltr';
      const label =
        loc === 'es' ? 'Notas del servidor' : loc === 'ar' ? 'ملاحظات' : 'Server notes';

      const ssrHtml = renderTextAreaHtml({
        id: 'ssr-notes',
        name: 'notes',
        label,
        value: 'Hydrated safely',
        lang: loc,
        dir,
        staticFallback: true,
      });

      const el = textArea(doc, '', [
        ['label', label],
        ['locale', loc],
        ['dir', dir],
        ['value', 'Hydrated safely'],
      ]);

      const ssrPreview = readout(doc, `SSR HTML: ${ssrHtml}`);
      const status = readout(
        doc,
        `Client locale=${loc} | dir=${dir} | fallbackRemoved=${String(!el.querySelector('textarea[data-war-ssr-fallback]'))}`,
      );

      target.append(stack(doc, el, ssrPreview, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Server notes'],
      ['locale', 'en'],
      ['value', 'Hydrated safely'],
    ]),
);
