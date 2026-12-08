import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F07',
    title: 'Server-side rendering and hydration',
    description:
      'Renders deterministic Declarative Shadow DOM markup on the server via renderCopyButtonToString() with localized accessible labels and hydrates cleanly on the client without mismatch.',
    expectedBehavior:
      'Changing locale updates both the server-rendered DSD markup and the hydrated client button identically.',
    controls: [
      choice('locale', 'Locale', 'en', ['en', 'es', 'fr', 'de', 'ar']),
    ],
    api: [
      {
        kind: 'function',
        name: 'renderCopyButtonToString(), renderCopyButtonHtml()',
        description:
          'Node/Edge-safe Declarative Shadow DOM serializer with locale and RTL direction support.',
      },
    ],
    async render(target, state) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const locale = String(state.locale);
      const ssrMarkup = m.renderCopyButtonToString({
        value: 'https://ui.warlockcode.com',
        locale,
        size: 'md',
        variant: 'outlined',
      });

      copyButton(target, locale === 'es' ? 'Copiar' : 'Copy', [
        ['value', 'https://ui.warlockcode.com'],
        ['locale', locale],
        ['variant', 'outlined'],
      ]);

      const pre = doc.createElement('pre');
      pre.textContent = `SSR DSD output (${locale}):\n${ssrMarkup}`;
      target.append(pre);
    },
  },
  (frame) =>
    frame === 'html'
      ? `import { renderCopyButtonToString } from '@warlockcode/warui';\nconst html = renderCopyButtonToString({ value: 'https://ui.warlockcode.com', locale: 'es' });`
      : copyButtonSource(frame, 'Copy', [
          ['value', 'https://ui.warlockcode.com'],
          ['locale', 'es'],
        ]),
);
