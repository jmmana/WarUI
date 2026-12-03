import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

const variants = ['primary', 'success', 'warning', 'danger'];

export default badgeExample(
  {
    featureId: 'BADG-A06-F03',
    title: 'High-contrast theme',
    description:
      'theme="high-contrast" is independent of the system mode: it uses the enhanced-ratio (7:1) palette, doubles borders and focus rings, and adds a diagonal pattern to warning and danger so status never relies on colour. Custom --war-badge-* tokens still win. Tab to a badge to see the thicker focus ring.',
    expectedBehavior:
      'Choosing high-contrast makes borders and the focus ring stronger and adds the pattern cue.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', ['light', 'dark', 'high-contrast']),
    ],
    api: [
      { kind: 'attribute', name: 'theme', type: 'high-contrast', description: 'Dedicated high-contrast theme.' },
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      target.append(
        region(
          doc,
          String(theme),
          ...variants.map((variant) =>
            badge(doc, '', [
              ['text', variant],
              ['variant', variant],
              ['theme', String(theme)],
              ['tabindex', '0'],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'danger'],
      ['variant', 'danger'],
      ['theme', 'high-contrast'],
    ]),
);
