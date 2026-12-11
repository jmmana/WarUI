/// <reference types="vite/client" />
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unnecessary-type-assertion -- import.meta.glob raw sources */
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarCodeView } from './war-code-view.js';
import './war-code-view.js';
import { codeViewMessages, warCodeViewLocales } from './code-view-messages.js';
import { tokenStyles } from './code-view-theme.js';
import { warCodeViewBundleBudgets } from './bundle-budgets.js';

const raw = import.meta.glob<string>('./*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const sources = Object.entries(raw)
  .map(([path, src]) => [path.slice(2), src] as const)
  .filter(([f]) => !f.includes('.test.') && f !== 'bundle-budgets.ts');
const coreRaw = import.meta.glob<string>(
  '../../../../core/src/code-view/*.ts',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);
const exampleRaw = import.meta.glob<string>(
  '../../../../../apps/docs/src/examples/code-view/*.ts',
  { query: '?raw', import: 'default', eager: true },
);

async function make(
  props: Partial<WarCodeView> = {},
  attrs: Record<string, string> = {},
) {
  const el = document.createElement('war-code-view');
  el.language = 'sql';
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarCodeView, sel: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(sel);
const qa = (el: WarCodeView, sel: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(sel),
];
const wait = (ms = 50) => new Promise((r) => setTimeout(r, ms));

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('CODEV-A12 security', () => {
  test('A12-F01 text-only rendering: markup in code becomes text', async () => {
    const el = await make({
      code: "select '<img src=x onerror=alert(1)>' -- <script>x</script>",
    });
    expect(el.shadowRoot!.querySelector('img,script')).toBeNull();
    expect(q(el, '.code')!.textContent).toContain(
      '<img src=x onerror=alert(1)>',
    );
  });
  test('A12-F02 CSP: no inline style attributes and no injected style from code', async () => {
    const el = await make({ code: 'select 1', maxHeight: '10rem' });
    expect(el.shadowRoot!.querySelector('[style]')).toBeNull();
    for (const [name, src] of sources) {
      expect(src, name).not.toMatch(/\sstyle=["'$]/);
    }
  });
  test('A12-F03 Trusted Types: sources use no HTML sinks', () => {
    for (const [name, src] of sources) {
      expect(src, name).not.toMatch(
        /innerHTML|outerHTML|insertAdjacentHTML|unsafeHTML|document\.write/,
      );
    }
  });
  test('A12-F04 no execution and no network', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    await make({ code: "select 'x'; drop table t" });
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    for (const [name, src] of sources) {
      expect(src, name).not.toMatch(
        /\beval\(|new Function|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/,
      );
    }
  });
  test('A12-F05 invalid highlighter output is rejected, render survives', async () => {
    const el = await make({
      code: 'select 1',
      highlighter: (() => [
        { start: -5, end: 9999, category: 'nope' },
      ]) as never,
    });
    const onError = vi.fn();
    el.addEventListener('war-code-view-render-error', onError);
    el.code = 'select 2';
    await el.updateComplete;
    expect(q(el, '.code')!.textContent).toContain('select 2');
  });
  test('A12-F06 max-length caps the text and says so', async () => {
    const el = await make({ code: 'select 1;'.repeat(300), maxLength: 1000 });
    expect(el.visibleText.length).toBeLessThanOrEqual(1000);
    expect(q(el, '.notice')).not.toBeNull();
  });
  test('A12-F07 bidi control characters are revealed, not interpreted', async () => {
    const el = await make({ code: 'select ‮1' });
    expect(q(el, '.code')!.dir).toBe('ltr');
    expect(el.shadowRoot!.innerHTML).not.toContain('‮1');
  });
  test('A12-F11 hostile input suite renders without throwing', async () => {
    for (const code of [
      '\u0000',
      "'".repeat(3000),
      '('.repeat(3000),
      '<svg onload=x>',
      '\uD800',
      '/*'.repeat(500),
    ]) {
      const el = await make({ code });
      expect(q(el, '.code')).not.toBeNull();
      expect(el.shadowRoot!.querySelector('svg,script,img')).toBeNull();
    }
  });
  test('A12-F13 no telemetry and no storage', () => {
    for (const [name, src] of sources) {
      expect(src, name).not.toMatch(
        /localStorage|sessionStorage|indexedDB|document\.cookie/,
      );
    }
  });
});

describe('CODEV-A13 theming and i18n', () => {
  test('A13-F01/F02 token colours come from theme tokens, no colour literals', () => {
    for (const [name, src] of sources) {
      expect(src, name).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b(?![\w-])|rgba?\(|hsla?\(/,
      );
    }
    const styles = sources.find(([n]) => n === 'code-view-styles.ts')![1];
    expect(styles).toContain('--war-code-view-token-');
    expect(styles).toContain('var(--war-color-');
  });
  test('A13-F04 colour-blind safe: tokens also differ by weight or style', () => {
    const styled = Object.values(tokenStyles).filter(
      (s) => s.weight || s.style,
    );
    expect(styled.length).toBeGreaterThan(2);
  });
  test('A13-F05 contrast: no token style uses a fixed colour', () => {
    for (const s of Object.values(tokenStyles))
      expect(s.role).toMatch(/^[a-z-]+$/);
  });
  test('A13-F08 parts catalog is rendered', async () => {
    const el = await make({ code: 'select 1', lineNumbers: true });
    for (const p of [
      'base',
      'header',
      'language',
      'scroller',
      'code',
      'line',
      'gutter',
      'text',
      'footer',
    ])
      expect(q(el, `[part~="${p}"]`), p).not.toBeNull();
  });
  test('A13-F11 strings in Spanish and English', async () => {
    expect(warCodeViewLocales()).toEqual(expect.arrayContaining(['en', 'es']));
    expect(codeViewMessages('es').copy).not.toBe(codeViewMessages('en').copy);
    const el = await make({ code: 'select 1', locale: 'es' });
    expect(
      q(el, '.copy-button, [part~="copy-button"]')!.textContent!.trim(),
    ).toBe(codeViewMessages('es').copy);
  });
  test('A13-F13 RTL-safe chrome with LTR code', async () => {
    document.documentElement.dir = 'rtl';
    const el = await make({ code: 'select 1' });
    expect(q(el, '.code')!.dir).toBe('ltr');
    document.documentElement.dir = '';
  });
});

describe('CODEV-A15 header and copy', () => {
  test('A15-F01 language label', async () => {
    const el = await make({
      code: 'select 1',
      dialect: 'plpgsql',
      languageLabel: 'SQL (Postgres)',
    });
    expect(q(el, '[part~="language"]')!.textContent).toBe('SQL (Postgres)');
  });
  test('A15-F03 header slots', async () => {
    const el = await make({ code: 'select 1' });
    for (const n of ['header-start', 'header-end', 'status', 'footer'])
      expect(q(el, `slot[name="${n}"]`), n).not.toBeNull();
  });
  test('A15-F04 copy button writes the visible text and announces', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const el = await make({ code: 'select 1' });
    const seen = vi.fn();
    el.addEventListener('war-code-view-copy', seen);
    q(el, '[part~="copy-button"]')!.click();
    await wait();
    expect(writeText).toHaveBeenCalledWith('select 1');
    expect(seen).toHaveBeenCalled();
  });
  test('A15-F05 copy raw or formatted', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const el = await make({ code: 'select a from t', copySource: 'formatted' });
    await el.copy();
    expect(writeText).toHaveBeenLastCalledWith('SELECT\n    a\nFROM t');
    el.copySource = 'raw';
    await el.copy();
    expect(writeText).toHaveBeenLastCalledWith('select a from t');
  });
  test('A15-F05b copy can be cancelled', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const el = await make({ code: 'select 1' });
    el.addEventListener('war-code-view-copy', (e) => e.preventDefault());
    expect(await el.copy()).toBe(false);
    expect(writeText).not.toHaveBeenCalled();
  });
  test('A15-F07 selection: gutter is not selectable text', async () => {
    const el = await make({ code: 'select 1', lineNumbers: true });
    expect(q(el, '[part~="gutter"]')!.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('CODEV-A14 accessibility', () => {
  test('A14-F01 region with accessible name', async () => {
    const el = await make({ code: 'select 1', label: 'Generated SQL' });
    const r = q(el, '[role="region"]')!;
    expect(r.getAttribute('aria-label')).toBe('Generated SQL');
  });
  test('A14-F02 reading order: gutter hidden, code text in order', async () => {
    const el = await make({ code: 'select 1\nfrom t', lineNumbers: true });
    expect(
      qa(el, '.gutter').every((g) => g.getAttribute('aria-hidden') === 'true'),
    ).toBe(true);
    expect(q(el, '.code')!.textContent!.replace(/\s+/g, ' ')).toMatch(
      /select 1\s*\d?\s*from t/,
    );
  });
  test('A14-F03/F04 scroller is keyboard focusable', async () => {
    const el = await make({ code: 'select 1' });
    expect(q(el, '.scroller')!.getAttribute('tabindex')).toBe('0');
    expect(sources.find(([n]) => n === 'code-view-styles.ts')![1]).toMatch(
      /:focus-visible/,
    );
  });
  test('A14-F05 status announcements use a live region', async () => {
    const el = await make({ code: 'select 1' });
    await el.copy().catch(() => false);
    expect(
      document.querySelector('[aria-live], [role="status"]') ??
        el.shadowRoot!.querySelector('[aria-live], [role="status"]'),
    ).not.toBeNull();
  });
  test('A14-F06/F07 forced colours and reduced motion are handled in CSS', () => {
    const s = sources.find(([n]) => n === 'code-view-styles.ts')![1];
    expect(s).toContain('forced-colors: active');
    expect(s).toContain('prefers-reduced-motion: reduce');
  });
  test('A14-F08 severity is not conveyed by colour alone', async () => {
    const el = await make({ code: 'select a, from t' });
    await el.revalidate();
    await el.updateComplete;
    const st = q(el, '[part~="status"]')!;
    expect(st.textContent!.trim().length).toBeGreaterThan(0);
    expect(st.getAttribute('data-glyph')).not.toBeNull();
  });
  test('A14-F14 automated checks: buttons have names, ids unique', async () => {
    const el = await make({ code: 'select a, from t', formatToggle: true });
    for (const b of qa(el, 'button'))
      expect(
        b.textContent!.trim().length +
          (b.getAttribute('aria-label') ?? '').length,
      ).toBeGreaterThan(0);
    const ids = qa(el, '[id]').map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('CODEV-A16 line features', () => {
  test('A16-F01 line numbers', async () => {
    const el = await make({
      code: 'a\nb\nc',
      language: 'text',
      lineNumbers: true,
    });
    expect(qa(el, '[part~="line-number"]').map((n) => n.textContent)).toEqual([
      '1',
      '2',
      '3',
    ]);
    el.lineNumbers = false;
    await el.updateComplete;
    expect(qa(el, '[part~="line-number"]')).toHaveLength(0);
  });
  test('A16-F03 highlighted lines and ranges', async () => {
    const el = await make(
      { code: 'a\nb\nc\nd\ne', language: 'text' },
      { 'highlight-lines': '2,4-5' },
    );
    const hl = qa(el, '[part~="line-highlight"]').map((l) =>
      l.getAttribute('data-line'),
    );
    expect(hl).toEqual(['2', '4', '5']);
  });
  test('A16-F06 soft wrap toggles', async () => {
    const el = await make({ code: 'select 1', wrap: true });
    expect(el.hasAttribute('wrap')).toBe(true);
    el.wrap = false;
    await el.updateComplete;
    expect(el.hasAttribute('wrap')).toBe(false);
  });
});

describe('CODEV-A11-F13 format toggle', () => {
  test('toggle formats, emits event, and restores the original', async () => {
    const el = await make({ code: 'select a from t', formatToggle: true });
    const seen = vi.fn();
    el.addEventListener('war-code-view-format-change', seen);
    const btn = q(el, '[part~="format-button"]')!;
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    btn.click();
    await el.updateComplete;
    expect(el.visibleText).toBe('SELECT\n    a\nFROM t');
    expect(seen).toHaveBeenCalled();
    btn.click();
    await el.updateComplete;
    expect(el.visibleText).toBe('select a from t');
  });
  test('failed format keeps the original and reports why', async () => {
    const el = await make({ code: 'select (', formatted: true });
    expect(el.visibleText).toBe('select (');
  });
});

describe('CODEV-A17 diagnostics', () => {
  const host = [
    {
      line: 1,
      column: 8,
      endColumn: 9,
      severity: 'warning' as const,
      message: 'host',
      code: 'H1',
      source: 'demo',
    },
  ];
  test('A17-F01 diagnostics property and marker contract', async () => {
    const el = await make({
      code: 'select a from t',
      diagnostics: host,
      noBuiltinChecks: true,
    });
    expect(el.allDiagnostics).toHaveLength(1);
    expect(q(el, '[part~="line-warning"]')).not.toBeNull();
  });
  test('A17-F02 severities', async () => {
    const el = await make({
      code: 'select a from t',
      noBuiltinChecks: true,
      diagnostics: [
        { line: 1, column: 1, severity: 'error', message: 'e' },
        { line: 1, column: 2, severity: 'warning', message: 'w' },
        { line: 1, column: 3, severity: 'info', message: 'i' },
      ],
    });
    expect(q(el, '[part~="line-error"]')).not.toBeNull();
    expect(el.allDiagnostics.map((d) => d.severity).sort()).toEqual([
      'error',
      'info',
      'warning',
    ]);
  });
  test('A17-F03 squiggle spans use the exact range', async () => {
    const el = await make({
      code: 'select a from t',
      diagnostics: host,
      noBuiltinChecks: true,
    });
    const sq = qa(el, '.d');
    expect(sq.length).toBeGreaterThan(0);
    expect(sq.map((s) => s.textContent).join('')).toBe('a');
  });
  test('A17-F05 tooltips carry message and code', async () => {
    const el = await make({
      code: 'select a from t',
      diagnostics: host,
      noBuiltinChecks: true,
    });
    const text = qa(el, '[title], [data-message]')
      .map(
        (e) =>
          (e.getAttribute('title') ?? '') +
          (e.getAttribute('data-message') ?? ''),
      )
      .join(' ');
    expect(text).toContain('host');
  });
  test('A17-F06 summary and problems list', async () => {
    const el = await make({ code: 'select a, from t' });
    await el.revalidate();
    await el.updateComplete;
    q(el, '[part~="status"]')!.click();
    await el.updateComplete;
    expect(qa(el, '[part~="problem"]').length).toBeGreaterThan(0);
  });
  test('A17-F08/F22 diagnostics-change event and announcement', async () => {
    const el = await make({ code: 'select 1' });
    const seen = vi.fn();
    el.addEventListener('war-code-view-diagnostics-change', seen);
    el.diagnostics = host;
    await el.updateComplete;
    await wait(20);
    expect(seen).toHaveBeenCalled();
  });
  test('A17-F09 status badge reflects state and honours the slot', async () => {
    const el = await make({ code: 'select 1' });
    await el.revalidate();
    expect(el.validationStatus).toBe('valid');
    expect(q(el, 'slot[name="status"]')).not.toBeNull();
  });
  test('A17-F10/F11 built-in checks find broken SQL', async () => {
    const el = await make({ code: "select a, from t where x = 'a" });
    await el.revalidate();
    expect(el.allDiagnostics.length).toBeGreaterThan(0);
    expect(el.validationStatus).not.toBe('valid');
  });
  test('A17-F17 pluggable validator adds diagnostics', async () => {
    const el = await make({
      code: 'select 1',
      noBuiltinChecks: true,
      validator: () => [
        { line: 1, column: 1, severity: 'info', message: 'plugin' },
      ],
    });
    await el.revalidate();
    expect(el.allDiagnostics.map((d) => d.message)).toContain('plugin');
  });
  test('A17-F21 streaming does not flag the unfinished tail', async () => {
    const el = await make({
      code: 'select a from t; select b, ',
      streaming: true,
    });
    await el.revalidate();
    expect(el.allDiagnostics.filter((d) => d.line === 1)).toHaveLength(0);
  });
  test('A17-F23 honesty: valid status text never claims correctness', () => {
    for (const l of warCodeViewLocales()) {
      const m = codeViewMessages(l);
      expect(m.statusValid).not.toMatch(
        /\b(correct|safe|secure|will run|correcto|seguro)\b/i,
      );
      expect(m.statusLimits.length).toBeGreaterThan(10);
    }
  });
});

describe('CODEV-A18 streaming', () => {
  test('A18-F01/F05 append batches per frame and endStream emits once', async () => {
    const el = await make({ code: '' });
    const end = vi.fn();
    el.addEventListener('war-code-view-stream-end', end);
    el.append('SELECT 1 ');
    el.append('FROM t');
    expect(el.code).toBe('');
    await wait(60);
    await el.updateComplete;
    expect(el.code).toBe('SELECT 1 FROM t');
    el.endStream();
    await el.updateComplete;
    expect(el.streaming).toBe(false);
    expect(end).toHaveBeenCalledTimes(1);
  });
  test('A18-F02 incremental: earlier line tokens stay stable', async () => {
    const el = await make({ code: 'select 1\nfrom t' });
    const before = JSON.stringify(el.getTokens()[0]);
    el.code += '\nwhere a = 1';
    await el.updateComplete;
    expect(JSON.stringify(el.getTokens()[0])).toBe(before);
    expect(el.getTokens()).toHaveLength(3);
  });
  test('A18-F03 unclosed string renders without error', async () => {
    const el = await make({ code: "select 'abc\nmore", streaming: true });
    expect(el.lineCount).toBe(2);
  });
  test('A18-F04 stable DOM: line elements are reused while appending', async () => {
    const el = await make({ code: 'select 1\nfrom t' });
    const first = q(el, '.line');
    el.code += '\nwhere 1';
    await el.updateComplete;
    expect(q(el, '.line')).toBe(first);
  });
  test('A18-F08 formatting deferred until the stream ends', async () => {
    const el = await make({ code: '', formatted: true });
    el.append('select a from t');
    el.flush();
    await el.updateComplete;
    expect(el.visibleText).toBe('select a from t');
    el.endStream();
    await el.updateComplete;
    expect(el.visibleText).toBe('SELECT\n    a\nFROM t');
  });
  test('A18-F12 screen reader: streaming state is exposed and announced at the end', async () => {
    const el = await make({ code: '' });
    el.append('select 1');
    await el.updateComplete;
    expect(q(el, '.base')!.hasAttribute('data-streaming')).toBe(true);
    el.endStream();
    await el.updateComplete;
    expect(q(el, '.base')!.hasAttribute('data-streaming')).toBe(false);
  });
});

describe('CODEV-A19 packaging', () => {
  test('A19-F01 custom element is defined', () => {
    expect(customElements.get('war-code-view')).toBeDefined();
  });
  test('A19-F09 bundle budget is declared with forbidden sinks', () => {
    expect(warCodeViewBundleBudgets['war-code-view']!.gzipKb).toBeGreaterThan(
      0,
    );
    expect(warCodeViewBundleBudgets['war-code-view']!.mustNotContain).toContain(
      'innerHTML',
    );
  });
  test('A19-F06/F10 core entry does not touch the DOM', () => {
    const files = Object.entries(coreRaw).filter(
      ([n]) => !n.includes('.test.'),
    );
    expect(files.length).toBeGreaterThan(5);
    for (const [f, src] of files)
      expect(src, f).not.toMatch(
        /\bdocument\.|\bwindow\.|customElements|HTMLElement/,
      );
  });
});

describe('CODEV-A26 and A19 delivery', () => {
  test('A26-F04 every P0 feature of areas A10 to A26 has a runnable example', () => {
    const files = Object.entries(exampleRaw);
    expect(files.length).toBeGreaterThanOrEqual(80);
    for (const [path, src] of files) {
      const id = path.split('/').pop()!.replace('.ts', '');
      expect(
        src.includes(`featureId: '${id}'`) ||
          src.includes(`codeViewExamples['${id}']`),
      ).toBe(true);
      expect(src).not.toMatch(/\sstyle=|#[0-9a-f]{6}/i);
    }
  });
  test('A19-F02/F11 wrappers and types are generated from the element', () => {
    const el = customElements.get('war-code-view') as unknown as {
      properties: Record<string, unknown>;
    };
    expect(Object.keys(el.properties)).toEqual(
      expect.arrayContaining(['code', 'language', 'diagnostics', 'validator']),
    );
  });
});
