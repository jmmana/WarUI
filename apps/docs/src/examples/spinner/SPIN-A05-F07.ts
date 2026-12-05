import {
  attrs,
  card,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F07',
    title: 'WCAG contrast compliance across themes',
    description:
      'Default spinner label tokens exceed `4.5:1` text contrast and indicator strokes exceed `3:1` non-text contrast in both light and dark themes, with dev-mode warnings for low-contrast custom overrides.',
    expectedBehavior:
      'Light and dark themes maintain accessible contrast ratios across caption positions.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark']),
      choice('labelPlacement', 'Label placement', 'bottom', ['bottom', 'end']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const theme = String(values.theme ?? 'light');
      const el = liveSpinner(doc, [
        ['label', 'Syncing data'],
        ...attrs(values, {
          theme: 'theme',
          labelPlacement: 'label-placement',
        }),
      ]);
      const container = card(doc, el, paragraph(doc, `${theme === 'dark' ? 'Dark' : 'Light'} theme: label >= 4.5:1, indicator >= 3:1`));
      container.setAttribute('data-war-theme', theme);
      target.append(container);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['theme', 'dark'],
      ['label', 'Syncing data'],
      ['label-placement', 'bottom'],
    ]),
);
