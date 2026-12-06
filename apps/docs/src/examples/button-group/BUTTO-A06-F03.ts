import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

const labels = ['Bold', 'Italic', 'Underline'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F03',
    title: 'High-contrast theme',
    description:
      'Dedicated high-contrast theme with thicker borders, stronger focus rings and pattern cues independent of system mode.',
    expectedBehavior:
      'High-contrast mode strengthens borders, focus rings and selected state cues.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'high-contrast',
        'light',
        'dark',
        'auto',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const theme = String(values.theme ?? 'high-contrast');
      const panel = doc.createElement('div');
      panel.style.padding = '1rem';
      panel.style.borderRadius = '0.5rem';
      panel.setAttribute('data-war-theme', theme === 'auto' ? 'light' : theme);
      panel.style.background = 'var(--war-color-surface)';
      panel.style.color = 'var(--war-color-on-surface)';
      const group = groupOf(doc, labels, [
        ['label', 'Formatting'],
        ['mode', 'single'],
        ['value', 'Bold'],
        ['separator', 'all'],
        ['theme', theme],
      ]);
      panel.append(group);
      target.append(panel);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Formatting'],
      ['mode', 'single'],
      ['value', 'Bold'],
      ['separator', 'all'],
      ['theme', 'high-contrast'],
    ]),
);
