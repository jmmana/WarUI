import {
  card,
  choice,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F11',
    title: 'Global WarUIConfig defaults provider (size, variant, color, locale, i18n)',
    description:
      'Provides a cascading configuration context (<war-ui-config>, WarUIConfigProvider, provideWarUI(), Blazor WarUIConfig) that sets shared defaults across all descendant spinners while preserving instance overrides.',
    expectedBehavior:
      'Updating provider defaults updates all descendant spinners immediately while respecting instance-level prop overrides.',
    controls: [
      choice('variant', 'Provider variant', 'success', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
      ]),
      choice('size', 'Provider size', 'lg', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    api: [
      {
        kind: 'element',
        name: '<war-ui-config>, WarUIConfigProvider, provideWarUI()',
        description:
          'Cascading configuration context across Shadow DOM boundaries and framework trees.',
      },
    ],
    async render(target, { variant, size }) {
      const doc = target.ownerDocument;
      const provider = doc.createElement('war-ui-config');
      provider.setAttribute('variant', String(variant));
      provider.setAttribute('size', String(size));
      provider.setAttribute('locale', 'es');

      const inherited = liveSpinner(doc, [['label-placement', 'end']]);
      const overridden = liveSpinner(doc, [
        ['size', 'xs'],
        ['variant', 'danger'],
        ['label', 'Instance override'],
        ['label-placement', 'end'],
      ]);

      provider.append(card(doc, inherited, overridden));
      const status = paragraph(
        doc,
        `Inherited: size=${String(size)}, variant=${String(variant)}, locale=es | Override: size=xs, variant=danger`,
      );
      target.append(panel(doc, provider, status));
      await Promise.all([inherited.updateComplete, overridden.updateComplete]);
    },
  },
  (frame) =>
    frame === 'html'
      ? `<war-ui-config size="lg" variant="success" locale="es">\n  <war-spinner></war-spinner>\n  <war-spinner size="xs" variant="danger"></war-spinner>\n</war-ui-config>`
      : spinnerSource(frame, '', [['size', 'lg'], ['variant', 'success']]),
);
