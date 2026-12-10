import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A10-F20',
  title: 'Zero-runtime static theming via build-time token compilation',
  description:
    'buildThemeCss compiles a theme definition to plain CSS custom properties: no theme provider, no style injection.',
  tag: 'war-button',
  markup: '<war-button>Themed</war-button>',
  code: "buildThemeCss({ name: 'brand', tokens: { fill: 'var(--brand)', radius: '0.5rem' } }, { selector: 'data-attribute' });",
  actions: [
    [
      'Compile :root',
      async () => {
        const { buildThemeCss } = await import('@warlockcode/warui');
        return buildThemeCss({
          name: 'brand',
          tokens: { fill: 'var(--war-color-primary)', radius: '0.5rem' },
          dark: { fill: 'var(--war-color-secondary)' },
        });
      },
    ],
    [
      'Compile [data-war-theme]',
      async () => {
        const { buildThemeCss } = await import('@warlockcode/warui');
        return buildThemeCss(
          { name: 'brand', tokens: { fill: 'var(--war-color-primary)' } },
          { selector: 'data-attribute' },
        );
      },
    ],
  ],
});
