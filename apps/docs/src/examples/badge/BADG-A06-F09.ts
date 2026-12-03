import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

const fonts: Record<string, string> = {
  default: '',
  serif: 'Georgia, serif',
  monospace: 'ui-monospace, monospace',
};

export default badgeExample(
  {
    featureId: 'BADG-A06-F09',
    title: 'Typography and number styling',
    description:
      'Font family, size, weight and numeric style are tokens (--war-badge-font-family, --war-badge-font-size, --war-badge-font-weight, --war-badge-numeric). Sizes are in rem so browser settings apply; fontScale(factor) scales the --war-font-size-* tokens. Numbers use tabular figures by default and long text truncates instead of overlapping. A missing font falls back to the next family in the list.',
    expectedBehavior: 'The text changes and stays readable without overlapping the icon.',
    controls: [
      choice('font', 'Font', 'default', Object.keys(fonts)),
      choice('scale', 'Font scale', '1', ['1', '1.5', '2', '3']),
    ],
    api: [
      { kind: 'css-property', name: '--war-badge-numeric', description: 'font-variant-numeric of the text.' },
      { kind: 'function', name: 'fontScale(factor)', description: 'Scaled --war-font-size-* tokens.' },
    ],
    async render(target, { font, scale }) {
      const doc = target.ownerDocument;
      const { fontScale } = await import('@warlockcode/warui-themes');
      const items = [
        badge(doc, '', [['text', '1,111'], ['icon', '★'], ['variant', 'primary']]),
        badge(doc, '', [['text', '8,888'], ['variant', 'neutral']]),
        badge(doc, '', [
          ['text', 'A very long label that must truncate and never overlap'],
          ['icon', '✚'],
          ['variant', 'info'],
        ]),
      ];
      const box = region(doc, undefined, ...items);
      const family = fonts[String(font)];
      if (family) box.style.setProperty('--war-badge-font-family', family);
      for (const [name, value] of Object.entries(fontScale(Number(scale))))
        box.style.setProperty(name, value);
      target.append(box);
    },
  },
  (frame) =>
    `${badgeSource(frame, '1,111', [['icon', '★']])}\n/* war-badge { --war-badge-font-family: Georgia, serif; --war-badge-numeric: tabular-nums; } */`,
);
