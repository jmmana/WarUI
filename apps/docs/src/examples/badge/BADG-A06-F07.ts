import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  preformatted,
  region,
} from '../../lib/badge-example.js';

const radii = ['0', '0.25rem', '0.5rem', '1rem'];

export default badgeExample(
  {
    featureId: 'BADG-A06-F07',
    title: 'Brand theming kit',
    description:
      'createTheme({ color, radius, font }) builds the primary tokens from a few brand values and checks every combination for contrast. The result is plain --war-* tokens you can paste into a stylesheet. Failing combinations (for example a very light brand as an outline or focus ring) are flagged, never hidden. Enter a #rgb or #rrggbb colour.',
    expectedBehavior:
      'A theme is applied to the preview and the contrast results list passes and failures.',
    controls: [
      { name: 'color', label: 'Brand colour', type: 'text', default: '#0f766e' },
      choice('radius', 'Radius', '0.5rem', radii),
    ],
    api: [
      { kind: 'function', name: 'createTheme(brand)', type: '{ tokens, contrast, ok, css() }', description: 'Derives tokens and contrast results.' },
    ],
    async render(target, { color, radius }) {
      const doc = target.ownerDocument;
      const { createTheme } = await import('@warlockcode/warui-themes');
      const items = ['primary', 'neutral'].map((variant) =>
        badge(doc, '', [
          ['text', variant === 'primary' ? 'Brand' : 'Neutral'],
          ['variant', variant],
          ['shape', 'rounded'],
        ]),
      );
      const preview = region(doc, undefined, ...items);
      try {
        const theme = createTheme({ color: String(color), radius: String(radius) });
        for (const [name, value] of Object.entries(theme.tokens))
          preview.style.setProperty(name, value);
        const lines = theme.contrast.map(
          (c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.ratio}:1 (needs ${c.required}:1) ${c.name}`,
        );
        target.append(preview, preformatted(doc, `${lines.join('\n')}\n\n${theme.css('.brand')}`));
      } catch (error) {
        target.append(preview, preformatted(doc, error instanceof Error ? error.message : 'Invalid brand.'));
      }
    },
  },
  (frame) =>
    `${badgeSource(frame, 'Brand', [['variant', 'primary']])}\n/* const theme = createTheme({ color: '#0f766e', radius: '0.5rem' }); theme.css('.brand'); */`,
);
