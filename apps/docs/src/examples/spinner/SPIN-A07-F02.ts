import {
  card,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F02',
    title: 'Built-in localized ARIA labels and valuetext',
    description:
      'Ships built-in translations (`loadingLabel`, `progressValueText`, `completedLabel`, `cancelLabel`) driven by `locale`, ancestor `lang`, `WarUIConfig`, or partial `i18n` overrides.',
    expectedBehavior:
      'Selecting any language translates default labels, completion text, and `aria-valuetext` immediately.',
    controls: [
      choice('locale', 'Locale', 'es', ['en', 'es', 'fr', 'de', 'ar', 'ja']),
      {
        name: 'customValueText',
        label: 'Custom progressValueText ({value})',
        type: 'text',
        default: '',
      },
    ],
    render(target, { locale, customValueText }) {
      const doc = target.ownerDocument;
      const loc = String(locale);
      const override = String(customValueText).trim();
      const indeterminate = liveSpinner(doc, [
        ['locale', loc],
        ['label-placement', 'end'],
      ]);
      const determinate = liveSpinner(doc, [
        ['locale', loc],
        ['determinate', true],
        ['value', '65'],
        ['show-value', true],
      ]);
      if (override) {
        indeterminate.i18n = { progressValueText: override };
        determinate.i18n = { progressValueText: override };
      }
      const info = paragraph(doc, '');
      info.style.fontFamily = 'monospace';
      info.style.fontSize = 'var(--war-font-size-xs)';
      void Promise.all([
        indeterminate.updateComplete,
        determinate.updateComplete,
      ]).then(() => {
        info.textContent =
          `label="${indeterminate.strings.loadingLabel}" · ` +
          `aria-label="${determinate.getAttribute('aria-label') ?? ''}" · ` +
          `aria-valuetext="${determinate.getAttribute('aria-valuetext') ?? ''}" · ` +
          `completed="${determinate.strings.completedLabel}"`;
      });
      target.append(card(doc, indeterminate, determinate), info);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['locale', 'es'],
      ['determinate', true],
      ['value', '65'],
      ['show-value', true],
    ]),
);
