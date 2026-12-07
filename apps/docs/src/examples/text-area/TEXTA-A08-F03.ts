import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F03',
    title: 'High-contrast theme',
    description:
      'Includes a dedicated `high-contrast` theme with strong borders, thick focus rings, and pattern/symbol state cues independent of system mode.',
    expectedBehavior:
      'Selecting high-contrast strengthens borders, focus outlines, and non-color state indicators.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'high-contrast',
        'light',
        'dark',
      ]),
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Enhanced contrast text area', [
        ['label', 'High-contrast setting'],
        ['theme', String(theme)],
        ['warn', 'Verify compliance notes'],
      ]);
      const status = readout(
        doc,
        `Active theme: ${String(theme)} (7:1 text contrast in high-contrast)`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Enhanced contrast text area', [
      ['label', 'High-contrast setting'],
      ['theme', 'high-contrast'],
    ]),
);
