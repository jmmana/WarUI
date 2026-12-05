import {
  action,
  card,
  choice,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F08',
    title: 'Localized step progress template',
    description:
      'Supports step-based progress (`currentStep`, `totalSteps`) formatted via `Intl.NumberFormat(locale)` and localized `stepOfTotal` templates, automatically computing percentage progress when `value` is omitted.',
    expectedBehavior:
      'Stepping advances the readout (`"Step 1 of 8"` -> `"Step 2 of 8"`) and `aria-valuenow` percentage in the active locale and numeral script.',
    controls: [
      choice('locale', 'Locale', 'en', ['en', 'es', 'ar-SA-u-nu-arab']),
      num('currentStep', 'Current step', 3, 0, 8),
    ],
    render(target, { locale, currentStep }) {
      const doc = target.ownerDocument;
      const loc = String(locale);
      const total = 8;
      let step = Math.min(total, Math.max(0, Number(currentStep)));
      const el = liveSpinner(doc, [
        ['size', 'lg'],
        ['locale', loc],
        ['dir', loc.startsWith('ar') ? 'rtl' : 'ltr'],
        ['current-step', String(step)],
        ['total-steps', String(total)],
        ['show-value', true],
        ['label-position', 'outside'],
      ]);
      const info = paragraph(doc, '');
      info.style.fontFamily = 'monospace';
      info.style.fontSize = 'var(--war-font-size-xs)';
      const refresh = (): void => {
        void el.updateComplete.then(() => {
          info.textContent =
            `aria-valuenow="${el.getAttribute('aria-valuenow') ?? ''}" · ` +
            `aria-valuetext="${el.getAttribute('aria-valuetext') ?? ''}"`;
        });
      };
      const prev = action(doc, 'Prev Step', () => {
        step = Math.max(0, step - 1);
        el.currentStep = step;
        refresh();
      });
      const next = action(doc, 'Next Step', () => {
        step = Math.min(total, step + 1);
        el.currentStep = step;
        refresh();
      });
      target.append(card(doc, el, prev, next), info);
      refresh();
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['current-step', '3'],
      ['total-steps', '8'],
      ['show-value', true],
      ['label-position', 'outside'],
      ['locale', 'es'],
    ]),
);
