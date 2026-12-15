import { afterEach, expect, test, vi } from 'vitest';
import { DIAGRAM_TOKENS, diagramContrastRatio } from '@warlockcode/warui-core/diagram/theme';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(): Promise<WarDiagram> {
  const el = new WarDiagram();
  const model = createDiagramModel();
  model.addNode({ id: 'a', type: 'process', x: 10, y: 20, width: 100, height: 50, data: { label: 'A' } });
  el.model = model;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const allCss = () => (WarDiagram.styles as { cssText?: string }[]).flat(Infinity as 1).map((s) => s.cssText ?? '').join('\n');
// The shared WarElement base (focus ring, host font) is outside the diagram's own layer.
const css = () => allCss().slice(allCss().indexOf(':host{--war-diagram-'));
afterEach(() => document.body.replaceChildren());

test('DIAG-A25-F01 every token has a default, a category and consumers; no empty values', () => {
  expect(DIAGRAM_TOKENS.length).toBeGreaterThan(20);
  for (const t of DIAGRAM_TOKENS) {
    expect(t.default.trim(), t.name).not.toBe('');
    expect(t.consumers.trim(), t.name).not.toBe('');
    expect(['color', 'stroke', 'shape', 'typography', 'spacing', 'motion']).toContain(t.category);
  }
  expect(new Set(DIAGRAM_TOKENS.map((t) => t.name)).size).toBe(DIAGRAM_TOKENS.length);
});

test('DIAG-A25-F01 the stylesheet declares every token on :host and paints only through tokens', () => {
  const text = css();
  for (const t of DIAGRAM_TOKENS) expect(text, t.name).toContain(`--war-diagram-${t.name}:`);
  // every var(--war-diagram-x) reference is a declared token
  const names = new Set(DIAGRAM_TOKENS.map((t) => t.name));
  for (const m of text.matchAll(/var\(--war-diagram-([a-z-]+)/g)) expect(names.has(m[1]!), m[1]).toBe(true);
  // shared tokens are only reached through the token layer, never read at a painting rule
  const painting = text.replace(/:host\{[^}]*\}/g, '').replace(/:host\(\[data-war-theme='[a-z]+'\]\)\{[^}]*\}/g, '');
  expect(painting).not.toMatch(/var\(--war-color-/);
  expect(painting).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
});

test('DIAG-A25-F01 the default theme needs no JavaScript configuration', async () => {
  const el = await mount();
  expect(el.theme).toBe('auto');
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

test('DIAG-A25-F02 theme="dark" sets data-war-theme; auto removes it; setTheme works', async () => {
  const el = await mount();
  el.theme = 'dark';
  await el.updateComplete;
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  el.setTheme('light');
  await el.updateComplete;
  expect(el.getAttribute('data-war-theme')).toBe('light');
  el.setTheme('auto');
  await el.updateComplete;
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

test('DIAG-A25-F02 switching keeps positions, viewport and selection and fires no layout/viewport event', async () => {
  const el = await mount();
  el.selectedIds = ['a'];
  el.zoomAt(1.5, 50, 50);
  await el.updateComplete;
  const before = { viewport: { ...el.viewport }, nodes: JSON.stringify(el.model.nodes), sel: [...el.selectedIds] };
  const layout = vi.fn();
  el.addEventListener('war-viewport-change', layout);
  el.addEventListener('war-layout', layout);
  for (let i = 0; i < 10; i += 1) {
    el.theme = i % 2 ? 'light' : 'dark';
    await el.updateComplete;
  }
  expect(el.viewport).toEqual(before.viewport);
  expect(JSON.stringify(el.model.nodes)).toBe(before.nodes);
  expect(el.selectedIds).toEqual(before.sel);
  expect(layout).not.toHaveBeenCalled();
  expect(el.getAttribute('data-war-theme')).toBe('light');
});

test('DIAG-A25-F02 an unknown theme falls back to light and warns once', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await mount();
  el.theme = 'neon' as never;
  await el.updateComplete;
  expect(el.getAttribute('data-war-theme')).toBe('light');
  el.theme = 'neon2' as never;
  await el.updateComplete;
  expect(warn.mock.calls.filter((c) => String(c[0]).includes('unknown theme'))).toHaveLength(1);
  warn.mockRestore();
});

test('DIAG-A25-F02 theme-transition adds the cross-fade class', async () => {
  const el = await mount();
  el.themeTransition = true;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.frame')!.classList.contains('theme-animate')).toBe(true);
});

test('DIAG-A25-F02 text and focus colours meet WCAG AA in both built-in themes', () => {
  const text = css();
  const pal = (theme: string) => {
    const block = text.match(new RegExp(`data-war-theme='${theme}'\\]\\)\\{([^}]*)\\}`))![1]!;
    return Object.fromEntries([...block.matchAll(/--war-color-([a-z-]+):(#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]));
  };
  for (const theme of ['light', 'dark']) {
    const p = pal(theme);
    expect(diagramContrastRatio(p['on-surface']!, p.surface!), `${theme} text`).toBeGreaterThanOrEqual(4.5);
    expect(diagramContrastRatio(p['on-primary-container']!, p['primary-container']!), `${theme} node text`).toBeGreaterThanOrEqual(4.5);
    expect(diagramContrastRatio(p['focus-ring']!, p.surface!), `${theme} focus`).toBeGreaterThanOrEqual(3);
  }
});
