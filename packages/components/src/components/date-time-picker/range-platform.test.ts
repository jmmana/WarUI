import { describe, expect, it } from 'vitest';
import {
  adapterEventName,
  auditCspSource,
  cdnSnippet,
  createEngineRegistry,
  createLazyLoader,
  detectCapabilities,
  formEntries,
  importFor,
  isServerSerializable,
  metaFrameworkRecipe,
  neededPolyfills,
  normalizePayload,
  overlayStrategy,
  renderStaticMonth,
  resolveToday,
  runAdapterConformance,
  scopedTagName,
  themeVariables,
  usageSnippet,
  type Framework,
} from './exports.js';

const frameworks: Framework[] = [
  'wc',
  'react',
  'vue',
  'angular',
  'svelte',
  'solid',
];

describe('range platform adapters', () => {
  it.each(frameworks)(
    'writes a %s usage snippet with and without a cell',
    (framework) => {
      expect(usageSnippet(framework)).toContain('range');
      expect(
        usageSnippet(framework, { controlled: true, cell: true }),
      ).toContain('range');
    },
  );

  it('writes a CDN snippet for a version', () => {
    expect(cdnSnippet('1.2.3')).toContain('@1.2.3');
    expect(cdnSnippet('1.0.0', 'https://cdn.test')).toContain(
      'https://cdn.test',
    );
  });

  it('names the change event of each adapter', () => {
    expect(adapterEventName('vue')).toBe('update:modelValue');
    expect(adapterEventName('wc')).toBe('war-change');
  });

  it('normalizes every payload to the same range', () => {
    const range = { start: '2026-01-01', end: '2026-01-02' };
    expect(normalizePayload('react', { detail: range })).toEqual(range);
    expect(normalizePayload('wc', range)).toEqual(range);
    expect(normalizePayload('vue', ['2026-01-01', '2026-01-02'])).toEqual(
      range,
    );
    expect(normalizePayload('vue', undefined)).toEqual({
      start: undefined,
      end: undefined,
    });
  });

  it('builds form entries and theme variables', () => {
    expect(formEntries('stay', { start: '2026-01-01' })).toEqual([
      ['stay-start', '2026-01-01'],
      ['stay-end', ''],
    ]);
    expect(
      themeVariables({ accent: 'var(--war-color-danger)', radius: '4px' }),
    ).toBe('--war-accent: var(--war-color-danger); --war-radius: 4px;');
  });

  it('maps features to entries and meta frameworks to recipes', () => {
    expect(importFor('zones')).toContain('zones');
    expect(importFor('nothing')).toBeUndefined();
    expect(metaFrameworkRecipe('next')).toContain('use client');
    expect(metaFrameworkRecipe('other')).toBeUndefined();
  });

  it('loads once per key', async () => {
    let calls = 0;
    const loader = createLazyLoader((key) => {
      calls++;
      return Promise.resolve(key.toUpperCase());
    });
    expect(loader.has('a')).toBe(false);
    expect(await loader.get('a')).toBe('A');
    await loader.get('a');
    expect(calls).toBe(1);
    expect(loader.has('a')).toBe(true);
  });

  it('renders a static month and picks the right today', () => {
    const html = renderStaticMonth('2026-02-01');
    expect(html.match(/data-date=/g)).toHaveLength(28);
    expect(resolveToday('server', 'client', false)).toBe('server');
    expect(resolveToday('server', 'client', true)).toBe('client');
  });

  it('checks what can cross a server boundary', () => {
    expect(isServerSerializable({ a: [1, 'x'] })).toBe(true);
    expect(isServerSerializable({ a: () => 1 })).toBe(false);
    expect(isServerSerializable(Symbol('s'))).toBe(false);
  });
});

describe('range platform capabilities', () => {
  it('detects capabilities from a probe object', () => {
    const modern = detectCapabilities({
      HTMLElement: { prototype: { showPopover() {} } },
      CSS: { supports: () => true },
      Intl: {},
      ElementInternals: class {},
    });
    expect(modern).toEqual({
      popover: true,
      anchorPositioning: true,
      intl: true,
      formAssociated: true,
    });
    expect(overlayStrategy(modern)).toBe('top-layer');
    expect(neededPolyfills(modern)).toEqual([]);
    const old = detectCapabilities({});
    expect(overlayStrategy(old)).toBe('portal');
    expect(neededPolyfills(old)).toEqual(['popover', 'anchor-positioning']);
    expect(detectCapabilities().intl).toBe(true);
  });

  it('flags source constructs that strict CSP forbids', () => {
    expect(
      auditCspSource(
        "eval('x'); new Function('y'); el.innerHTML = 'a'; document.write('b'); el.setAttribute('style', 'c')",
      ),
    ).toEqual([
      'eval',
      'new-function',
      'inner-html',
      'inline-style-attr',
      'document-write',
    ]);
    expect(auditCspSource('const a = 1')).toEqual([]);
  });

  it('scopes tag names and registers date engines', () => {
    expect(scopedTagName('1.2.3')).toBe('war-date-time-picker-v1-2-3');
    const registry = createEngineRegistry();
    registry.register({ name: 'mine', parse: () => 1 });
    expect(registry.names()).toEqual(['native', 'mine']);
    expect(registry.resolve('mine').parse('x')).toBe(1);
    expect(registry.resolve('unknown').name).toBe('native');
  });

  it('compares adapters on one scenario', () => {
    const same = runAdapterConformance(
      { a: () => ({ start: 'x' }), b: () => ({ start: 'x' }) },
      ['s'],
    );
    expect(same.equal).toBe(true);
    const different = runAdapterConformance(
      { a: () => ({ start: 'x' }), b: () => ({ start: 'y' }) },
      ['s'],
    );
    expect(different.equal).toBe(false);
  });
});
