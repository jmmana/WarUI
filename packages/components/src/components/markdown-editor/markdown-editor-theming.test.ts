import { afterEach, expect, it } from 'vitest';
import { mdMake } from './md-test-kit.js';
import { mdTokenRules } from './md-styles-theming.js';

afterEach(() => document.body.replaceChildren());

const cssOf = (el: Element): string =>
  el
    .shadowRoot!.adoptedStyleSheets.flatMap((sheet) =>
      [...sheet.cssRules].map((rule) => rule.cssText),
    )
    .join('\n');

it('adopts the --war-md-* tokens with the component tokens as fallback', async () => {
  const el = await mdMake({ defaultValue: '# a' });
  expect(cssOf(el)).toContain('--war-md-syntax-heading');
  for (const name of ['bg', 'color', 'border-color', 'radius', 'font-mono'])
    expect(mdTokenRules.cssText).toContain(
      `var(--war-md-${name}, var(--war-markdown-editor-`,
    );
});
