import {
  card,
  check,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F12',
    title: 'Localized aria-roledescription',
    description:
      'Allows localizing or customizing `aria-roledescription` via `localizeRole` and `i18n` (`progressRoleDescription`, `statusRoleDescription`) while preserving standard WAI-ARIA `progressbar` and `status` semantics.',
    expectedBehavior:
      'Localized role descriptions apply cleanly across locales without altering the standard WAI-ARIA `role`.',
    controls: [
      choice('locale', 'Locale', 'es', ['en', 'es', 'de']),
      check('determinate', 'Determinate (progressbar)', true),
    ],
    render(target, { locale, determinate }) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['localize-role', true],
        ['locale', String(locale)],
        ['label-placement', 'end'],
        ...(determinate
          ? ([
              ['determinate', true],
              ['value', '45'],
              ['show-value', true],
            ] as const)
          : ([] as const)),
      ]);
      const info = paragraph(doc, '');
      info.style.fontFamily = 'monospace';
      info.style.fontSize = 'var(--war-font-size-xs)';
      void el.updateComplete.then(() => {
        info.textContent =
          `role="${el.getAttribute('role') ?? ''}" · ` +
          `aria-roledescription="${el.getAttribute('aria-roledescription') ?? ''}"`;
      });
      target.append(card(doc, el, info));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['localize-role', true],
      ['determinate', true],
      ['value', '45'],
      ['locale', 'es'],
    ]),
);
