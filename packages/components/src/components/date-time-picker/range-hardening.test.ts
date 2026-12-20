import { describe, expect, it, vi } from 'vitest';
import {
  callIsolated,
  checkPropTypes,
  clampConfig,
  copyDate,
  createErrorChannel,
  createOnce,
  createRequestCounter,
  cspHeader,
  escapeLabel,
  normalizeRange,
  offlineLocales,
  parseTypedDate,
  renderRich,
  resolveConstraints,
  runSelfAudit,
  safeMerge,
  safeRender,
  sanitizeBounds,
  sanitizePaste,
  sanitizeTemplate,
  serializeRangeField,
  stripTags,
  styleStrategy,
  telemetryFindings,
} from './exports.js';

describe('range hardening text and markup', () => {
  it('escapes labels, strips tags and sanitizes templates', () => {
    expect(escapeLabel('<a href="x">&')).toBe(
      '&#60;a href=&#34;x&#34;&#62;&#38;',
    );
    expect(stripTags('a<b>c</b>')).toBe('ac');
    expect(
      sanitizeTemplate(
        '<b onclick="x">ok</b><script>bad()</script><div>no</div><EM>y</EM>',
      ),
    ).toBe('<b>ok</b>no<em>y</em>');
    expect(sanitizeTemplate('<p>x</p>', ['p'])).toBe('<p>x</p>');
  });

  it('renders rich content only through a sanitizer', () => {
    expect(renderRich('<b>x</b>')).toBe('&#60;b&#62;x&#60;/b&#62;');
    expect(renderRich('<b>x</b>', (html) => stripTags(html))).toBe('x');
  });

  it('cleans typed and pasted text', () => {
    expect(parseTypedDate('2026-1-5')).toBe('2026-01-05');
    expect(parseTypedDate('2026/02/30')).toBeUndefined();
    expect(parseTypedDate('abc')).toBeUndefined();
    expect(parseTypedDate('2'.repeat(40))).toBeUndefined();
    expect(sanitizePaste('a\u0000b\u200bc')).toBe('abc');
    expect(sanitizePaste('x'.repeat(100), 5)).toBe('xxxxx');
  });
});

describe('range hardening policies', () => {
  it('counts requests and finds telemetry', () => {
    const real = vi.fn(() => 'done');
    const counter = createRequestCounter(real);
    expect(counter.fetch('/a')).toBe('done');
    createRequestCounter().fetch('/b');
    expect(counter.count).toBe(1);
    expect(telemetryFindings('fetch(url); gtag("x"); Sentry.init()')).toEqual([
      'fetch',
      'gtag',
      'sentry',
    ]);
    expect(offlineLocales(['en-US', 'es'])).toContain('en-US');
  });

  it('writes a CSP header and picks a style strategy', () => {
    expect(cspHeader()).toContain("style-src 'self';");
    expect(cspHeader('abc')).toContain("'nonce-abc'");
    expect(styleStrategy({ adoptedStyleSheets: true })).toBe('adopted');
    expect(styleStrategy({ adoptedStyleSheets: false, nonce: 'n' })).toBe(
      'nonce',
    );
    expect(styleStrategy({ adoptedStyleSheets: false })).toBe('external');
  });

  it('turns invalid bounds into issues, or an error when strict', () => {
    expect(
      sanitizeBounds({ min: '2026-01-01', max: 'bad', other: undefined }),
    ).toEqual({
      value: { min: '2026-01-01' },
      issues: ['max: invalid date'],
    });
    expect(() => sanitizeBounds({ max: 'bad' }, 'strict')).toThrow(RangeError);
    expect(sanitizeBounds({ min: '2026-01-01' }, 'strict').issues).toEqual([]);
  });

  it('orders reversed ranges and resolves conflicting constraints', () => {
    expect(normalizeRange('2026-01-05', '2026-01-01')).toEqual({
      range: { start: '2026-01-01', end: '2026-01-05' },
      reversed: true,
    });
    expect(normalizeRange('2026-01-01', '2026-01-05').reversed).toBe(false);
    expect(resolveConstraints('2026-02-01', '2026-01-01').status).toBe(
      'conflict',
    );
    expect(
      resolveConstraints('2026-01-01', '2026-01-02', [
        '2026-01-01',
        '2026-01-02',
      ]).status,
    ).toBe('nothing-selectable');
    expect(
      resolveConstraints('2026-01-01', '2026-01-10', ['2026-01-02']).status,
    ).toBe('ok');
    expect(resolveConstraints(undefined, undefined).status).toBe('ok');
  });

  it('checks props and merges options safely', () => {
    expect(
      checkPropTypes({ a: 1, b: 'x', c: true }, { a: 'string', b: 'string' }),
    ).toEqual(['a: expected string, got number', 'c: unknown prop']);
    const merged = safeMerge(
      { a: { x: 1 }, list: [1] },
      JSON.parse(
        '{"a":{"y":2},"list":[2],"__proto__":{"bad":1},"constructor":1}',
      ) as Record<string, unknown>,
    );
    expect(merged).toEqual({ a: { x: 1, y: 2 }, list: [2] });
    expect(({} as Record<string, unknown>)['bad']).toBeUndefined();
  });

  it('caps configurations and serializes fields', () => {
    expect(clampConfig({ months: 99, presets: -1, maxRangeDays: 0 })).toEqual({
      months: 12,
      presets: 0,
      maxRangeDays: 1,
    });
    expect(clampConfig({})).toEqual({
      months: 1,
      presets: 0,
      maxRangeDays: 366,
    });
    expect(serializeRangeField({ start: '2026-01-01', end: 'bad' })).toEqual([
      '2026-01-01',
      '',
    ]);
    const date = new Date(5);
    expect(copyDate(date)).not.toBe(date);
    expect(copyDate(date).getTime()).toBe(5);
  });
});

describe('range hardening errors', () => {
  it('initializes once', () => {
    const init = vi.fn(() => ({}));
    const get = createOnce(init);
    expect(get()).toBe(get());
    expect(init).toHaveBeenCalledOnce();
  });

  it('contains render failures and forwards errors', () => {
    expect(
      safeRender(
        () => 'ok',
        () => 'fallback',
      ),
    ).toBe('ok');
    expect(
      safeRender(
        () => {
          throw new Error('x');
        },
        (error) => `fb:${(error as Error).message}`,
      ),
    ).toBe('fb:x');
    const onError = vi.fn();
    const channel = createErrorChannel(onError);
    expect(channel.capture('a', () => 5)).toBe(5);
    expect(
      channel.capture('b', () => {
        throw new Error('boom');
      }),
    ).toBeUndefined();
    expect(onError).toHaveBeenCalledWith(expect.any(Error), 'b');
  });

  it('isolates a throwing consumer callback', () => {
    const onError = vi.fn();
    expect(callIsolated(undefined, 1, onError)).toBe(true);
    expect(callIsolated(() => undefined, 1, onError)).toBe(true);
    expect(
      callIsolated(
        () => {
          throw new Error('x');
        },
        1,
        onError,
      ),
    ).toBe(false);
    expect(onError).toHaveBeenCalledOnce();
  });

  it('summarizes a self audit', () => {
    expect(
      runSelfAudit({
        good: () => true,
        bad: () => false,
        throws: () => {
          throw new Error('x');
        },
      }),
    ).toEqual({ passed: 1, total: 3, failed: ['bad', 'throws'] });
  });
});
