import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

const NAMES = ['Zebra', 'Ärger', 'Öresund', 'Álvaro', 'Apple'];

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'Sorts copied lists with Intl.Collator respecting locale accent and alphabet rules, and abbreviates long labels at grapheme boundaries while keeping the full accessible name.',
    expectedBehavior:
      'Switch locale and click Copy to sort and copy the list according to that locale alphabet.',
    controls: [choice('locale', 'Locale', 'sv-SE', ['en-US', 'es-ES', 'sv-SE'])],
    render(target, { locale }) {
      const el = copyButton(target, '', [
        ['locale', String(locale)],
        ['label', 'Internationalization & Localization'],
        ['abbreviate', '18'],
        ['sort-values', true],
        ['separator', ', '],
      ]) as HTMLElement & { values?: string[] };
      el.values = [...NAMES];
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['locale', 'sv-SE'],
      ['label', 'Internationalization & Localization'],
      ['abbreviate', '18'],
      ['sort-values', true],
    ]),
);
