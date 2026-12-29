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

const base = (el: Element) =>
  el.shadowRoot!.querySelector<HTMLElement>('.base')!;
const settle = () => new Promise((done) => setTimeout(done));

it('follows data-theme and .dark around it, and lets theme override them', async () => {
  const el = await mdMake({ defaultValue: 'a' });
  expect(base(el).dataset['theme']).toBeUndefined();
  document.documentElement.classList.add('dark');
  await settle();
  expect(base(el).dataset['theme']).toBe('dark');
  document.documentElement.classList.remove('dark');
  document.body.dataset['theme'] = 'high-contrast';
  await settle();
  expect(base(el).dataset['theme']).toBe('high-contrast');
  el.theme = 'light';
  await el.updateComplete;
  expect(base(el).dataset['theme']).toBe('light');
  expect(el.getAttribute('theme')).toBe('light');
  delete document.body.dataset['theme'];
  el.theme = 'auto';
  await el.updateComplete;
  await settle();
  expect(base(el).dataset['theme']).toBeUndefined();
});
