import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F07',
    title: 'Brand theming kit',
    description:
      'createCopyButtonTheme({ color, radius, font }) generates complete tokens from a few brand inputs, checks contrast for every state and flags failing combinations.',
    expectedBehavior:
      'Edit the brand colour or radius: the button restyles and the contrast checks and generated CSS tokens update live.',
    controls: [
      textControl('color', 'Brand colour', '#0f766e'),
      choice('radius', 'Radius', '0.5rem', ['0', '0.25rem', '0.5rem', '1rem']),
    ],
    api: [
      {
        kind: 'function',
        name: 'createCopyButtonTheme(brand)',
        type: '{ tokens, contrast, ok, css() }',
        description: 'Builds copy-button and base tokens with WCAG contrast checks.',
      },
      {
        kind: 'attribute',
        name: 'brand',
        type: 'string',
        description: 'Applies a #hex or JSON BrandInput via a CSP-safe adopted sheet.',
      },
    ],
    async render(target, state) {
      const doc = target.ownerDocument;
      const { createCopyButtonTheme } = await import('@warlockcode/warui');
      const out = doc.createElement('pre');
      const el = copyButton(target, 'Copy branded', [
        ['value', 'WARUI-BRAND-2026'],
      ]);
      try {
        const theme = createCopyButtonTheme({
          color: String(state.color),
          radius: String(state.radius),
        });
        el.brand = JSON.stringify({
          color: String(state.color),
          radius: String(state.radius),
        });
        const checks = theme.contrast
          .map((c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.ratio}:1 (needs ${c.required}:1) ${c.name}`)
          .join('\n');
        out.textContent = `${checks}\n\n${theme.css('.brand')}`;
      } catch (error) {
        out.textContent = error instanceof Error ? error.message : 'Invalid brand colour.';
      }
      target.append(out);
    },
  },
  (frame) =>
    `${copyButtonSource(frame, 'Copy branded', [
      ['value', 'WARUI-BRAND-2026'],
      ['brand', '#0f766e'],
    ])}\n/* createCopyButtonTheme({ color: '#0f766e', radius: '0.5rem' }).css('.brand') */`,
);
