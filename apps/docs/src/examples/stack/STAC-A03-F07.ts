import {
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

const COLORS: Record<string, string> = {
  default: '',
  subtle: 'var(--war-color-border-subtle)',
  accent: 'var(--war-color-accent, var(--war-color-primary))',
  contrast: 'CanvasText',
};

export default stackExample(
  {
    featureId: 'STAC-A03-F07',
    title: 'Custom divider colour',
    description:
      '--war-stac-divider-color tints the dividers; unset, they use the theme border colour. Keep a contrast of at least 3:1 for structural dividers.',
    expectedBehavior:
      'Dividers adopt the selected colour and adapt across themes.',
    controls: [
      choice('color', 'Divider colour', 'default', Object.keys(COLORS)),
      choice('theme', 'Theme', 'light', ['light', 'dark']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['divider', true],
          ['gap', 'md'],
        ],
        4,
      );
      const color = COLORS[String(values['color'] ?? 'default')] ?? '';
      if (color) element.style.setProperty('--war-stac-divider-color', color);
      const theme = String(values['theme'] ?? 'light');
      target.append(box(doc, `padding:0.5rem;color-scheme:${theme}`, element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', true],
      ['style', '--war-stac-divider-color: var(--war-color-border-subtle)'],
    ]),
);
