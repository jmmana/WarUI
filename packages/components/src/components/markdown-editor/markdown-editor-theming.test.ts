import { codeThemes, contrastRatio } from '@warlockcode/warui-themes';
import { afterEach, expect, it } from 'vitest';
import { mdMake } from './md-test-kit.js';
import { mdTokenRules, mdVariantRules } from './md-styles-theming.js';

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

it('reflects variant and frames each one, keeping the focus outline', async () => {
  const el = await mdMake({ defaultValue: 'a' });
  el.variant = 'borderless';
  await el.updateComplete;
  expect(el.getAttribute('variant')).toBe('borderless');
  for (const name of ['bordered', 'borderless', 'elevated'])
    expect(mdVariantRules.cssText).toContain(`[variant='${name}']`);
  expect(mdVariantRules.cssText).toContain('.base:focus-within');
});

it('names every region as a shadow part', async () => {
  const el = await mdMake({
    mode: 'split',
    showStatus: true,
    defaultValue: 'a',
  });
  await settle();
  await el.updateComplete;
  for (const part of [
    'base',
    'workspace',
    'source-pane',
    'source',
    'preview-pane',
    'preview',
    'status-bar',
  ])
    expect(
      el.shadowRoot!.querySelector(`[part~="${part}"]`),
      part,
    ).not.toBeNull();
});

it('exports the preview look as a sheet of its own', async () => {
  const el = await mdMake({ defaultValue: 'a' });
  el.previewTheme = 'editorial';
  el.codeTheme = 'nord';
  await el.updateComplete;
  const css = el.getPreviewCSS();
  expect(el.getAttribute('preview-theme')).toBe('editorial');
  expect(css).toContain('.preview pre');
  expect(css).toContain('Georgia');
  expect(css).toContain(codeThemes.nord.background);
  expect(css).not.toContain(':host');
});

it('keeps every code theme at 4.5:1 or more', () => {
  for (const { background, text } of Object.values(codeThemes))
    expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
});

it('takes density from the attribute, else from war-ui-config', async () => {
  const config = document.createElement('war-ui-config');
  config.setAttribute('density', 'compact');
  const el = document.createElement('war-markdown-editor');
  config.append(el);
  document.body.append(config);
  await el.updateComplete;
  await settle();
  expect(base(el).dataset['density']).toBe('compact');
  el.density = 'comfortable';
  await el.updateComplete;
  expect(base(el).dataset['density']).toBeUndefined();
});
