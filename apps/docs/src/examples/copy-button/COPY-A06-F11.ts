import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'Applies a theme to any region of a page (such as a card or dialog) via data-theme or ThemeProvider with nested overrides. Only changed tokens are written and portalled toasts inherit from their owner.',
    expectedBehavior:
      'Switch outer and inner region themes and click the nested button: the inner button and its toast match the nearest region.',
    controls: [
      choice('outer', 'Outer region theme', 'dark', [
        'light',
        'dark',
        'high-contrast',
      ]),
      choice('inner', 'Inner region theme', 'light', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    api: [
      {
        kind: 'attribute',
        name: 'data-theme',
        type: 'light | dark | high-contrast',
        description: 'Scoped theme region attribute inherited across shadow roots.',
      },
      {
        kind: 'class',
        name: 'ThemeProvider',
        type: 'ThemeProvider(target, options)',
        description:
          'Applies scoped themes writing only changed tokens and propagating to portals.',
      },
    ],
    async render(target, state) {
      const doc = target.ownerDocument;
      const { ThemeProvider } = await import('@warlockcode/warui');
      const outer = doc.createElement('div');
      outer.style.padding = '1rem';
      outer.style.borderRadius = '0.5rem';
      outer.style.border = '1px solid currentColor';

      const inner = doc.createElement('div');
      inner.style.padding = '1rem';
      inner.style.marginTop = '0.75rem';
      inner.style.borderRadius = '0.5rem';
      inner.style.border = '1px solid currentColor';

      const outerTheme = String(state.outer) as 'light' | 'dark' | 'high-contrast';
      const innerTheme = String(state.inner) as 'light' | 'dark' | 'high-contrast';

      const outerProvider = new ThemeProvider(outer, { theme: outerTheme });
      const innerProvider = new ThemeProvider(inner, { theme: innerTheme });

      outer.style.background = 'var(--war-color-surface)';
      outer.style.color = 'var(--war-color-on-surface)';
      inner.style.background = 'var(--war-color-surface)';
      inner.style.color = 'var(--war-color-on-surface)';

      target.append(outer);
      copyButton(outer, 'Outer button', [
        ['value', 'outer-scope'],
        ['toast', 'top-end'],
      ]);
      outer.append(inner);
      copyButton(inner, 'Nested button', [
        ['value', 'inner-scope'],
        ['toast', 'bottom-end'],
      ]);

      const info = doc.createElement('pre');
      info.textContent = `Inner written tokens count: ${Object.keys(innerProvider.writtenTokens).length} (outer: ${Object.keys(outerProvider.writtenTokens).length})`;
      target.append(info);
    },
  },
  (frame) =>
    `<div data-theme="dark">\n  ${copyButtonSource(frame, 'Scoped copy', [['value', 'scoped'], ['toast', 'bottom-end']])}\n</div>`,
);
