import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  getAutoCompleteBudgetedFilter,
  autoCompleteCreateLogger,
  createAutoCompleteStyle,
  autoCompleteRedactQuery,
  renderAutoCompleteHtml,
  autoCompleteScopedCache,
  getAutoCompleteTrustedPolicy,
  getAutoCompleteDetectPii,
  getAutoCompleteSanitizePaste,
  getAutoCompleteSecurityReport,
  getAutoCompleteSpoofCheck,
  computeAutoCompleteTruncateGraphemes,
  isAutoCompleteUrlAllowed,
  getAutoCompleteValidateRanges,
} from './autocomplete-security.js';
import { WarAutocomplete } from './war-autocomplete.js';

describe('security helpers', () => {
  it('F18-F21 paste pipeline strips, limits and runs custom steps', () => {
    const r = getAutoCompleteSanitizePaste('a​b‮c\u0007\nd', { maxLength: 100 });
    expect(r.text).toBe('abc d');
    expect(r.notes).toEqual(['newlines', 'control', 'zero-width', 'bidi']);
    expect(
      getAutoCompleteSanitizePaste('x'.repeat(10), {
        maxLength: 4,
        overflow: 'reject',
      }).text,
    ).toBeNull();
    expect(getAutoCompleteSanitizePaste('abcdef', { maxLength: 3 }).text).toBe(
      'abc',
    );
    expect(
      getAutoCompleteSanitizePaste('sk-secret', {
        steps: [(t) => (t.startsWith('sk-') ? null : t)],
      }).text,
    ).toBeNull();
  });
  it('F20 truncation never splits a grapheme', () => {
    expect(computeAutoCompleteTruncateGraphemes('éé', 2)).toBe('é');
  });
  it('F13 PII detectors include Luhn and IBAN checks', () => {
    expect(getAutoCompleteDetectPii('a@b.co')).toEqual(['email']);
    expect(getAutoCompleteDetectPii('4242 4242 4242 4242')).toEqual(['card']);
    expect(getAutoCompleteDetectPii('4242 4242 4242 4241')).toEqual([]);
    expect(getAutoCompleteDetectPii('GB82 WEST 1234 5698 7654 32')).toEqual([
      'iban',
    ]);
    expect(getAutoCompleteDetectPii('+1 415 555 0100')).toEqual(['phone']);
    expect(getAutoCompleteDetectPii('apple pie')).toEqual([]);
  });
  it('F22 spoof flags mixed scripts and exposes bidi controls', () => {
    expect(getAutoCompleteSpoofCheck('pаypal').mixedScripts).toBe(true);
    expect(getAutoCompleteSpoofCheck('paypal').mixedScripts).toBe(false);
    expect(getAutoCompleteSpoofCheck('a‮b').visible).toBe('a<U+202E>b');
  });
  it('F23 ranges are clamped and merged', () => {
    expect(
      getAutoCompleteValidateRanges(
        [
          [2, 5],
          [4, 9],
          [-3, 1],
          [8, 2],
          [Number.NaN, 1],
        ],
        6,
      ),
    ).toEqual([
      [0, 1],
      [2, 6],
    ]);
  });
  it('F05 URL policy blocks dangerous schemes', () => {
    expect(isAutoCompleteUrlAllowed('https://a.test')).toBe(true);
    expect(isAutoCompleteUrlAllowed('/local')).toBe(true);
    expect(isAutoCompleteUrlAllowed('java\tscript:alert(1)')).toBe(false);
    expect(isAutoCompleteUrlAllowed('data:text/html,x')).toBe(false);
  });
  it('F24 budgeted filter stops when the time runs out', () => {
    let t = 0;
    const r = getAutoCompleteBudgetedFilter(
      Array.from({ length: 2000 }, (_, i) => i),
      () => true,
      5,
      () => (t += 3),
    );
    expect(r.complete).toBe(false);
    expect(r.items.length).toBeLessThan(2000);
  });
  it('F26 report flags risky configuration', () => {
    expect(
      getAutoCompleteSecurityReport({ renderMode: 'html', maxQueryLength: 50 }),
    ).toEqual(['html render mode without a sanitizer']);
  });
});

describe('element privacy', () => {
  afterEach(() => document.body.replaceChildren());
  async function make(setup: (e: WarAutocomplete) => void) {
    const el = new WarAutocomplete();
    el.options = ['One'];
    setup(el);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  it('F13 piiFilter keeps personal data out of the history', async () => {
    const el = await make((e) => {
      e.recentSearches = {};
      e.piiFilter = true;
    });
    el.recordRecent('a@b.co');
    el.recordRecent('apple');
    expect(el.getRecent()).toEqual(['apple']);
  });
  it('F17 sensitive mode turns history, autofill and spellcheck off', async () => {
    const el = await make((e) => {
      e.recentSearches = {};
      e.sensitive = true;
      e.nativeAutocomplete = 'on';
    });
    el.recordRecent('x');
    expect(el.getRecent()).toEqual([]);
    const i = el.shadowRoot!.querySelector('[part=input]')!;
    expect(i.getAttribute('autocomplete')).toBe('off');
    expect(i.getAttribute('spellcheck')).toBe('false');
  });
  it('F18/F20 paste is cleaned and limited before it reaches the input', async () => {
    const el = await make((e) => {
      e.maxQueryLength = 5;
    });
    const i = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    const ev = new Event('paste', {
      bubbles: true,
      cancelable: true,
    }) as ClipboardEvent;
    Object.defineProperty(ev, 'clipboardData', {
      value: { getData: () => 'ab​cdefgh' },
    });
    i.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(i.value).toBe('abcde');
  });
  it('F26 securityReport emits warnings', async () => {
    const el = await make(() => undefined);
    const seen: unknown[] = [];
    el.addEventListener('war-security-warning', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    expect(el.securityReport()).toContain('no maximum query length');
    expect(seen.length).toBeGreaterThan(0);
  });
});

describe('A24 html, csp, trusted types, redaction, scoped cache', () => {
  it('F04 html without sanitizer falls back to text with a warning', () => {
    expect(renderAutoCompleteHtml('<b>x</b>', { renderMode: 'html' })).toEqual({
      mode: 'text',
      value: '<b>x</b>',
      warning: 'HTML_WITHOUT_SANITIZER',
    });
    let calls = 0;
    const cache = new Map();
    const opts = {
      renderMode: 'html' as const,
      htmlSanitizer: (h: string) => (calls++, h.replace(/<script.*?>/g, '')),
      cache,
    };
    expect(renderAutoCompleteHtml('<i>a</i>', opts).mode).toBe('html');
    renderAutoCompleteHtml('<i>a</i>', opts);
    expect(calls).toBe(1);
    expect(
      renderAutoCompleteHtml('x', {
        renderMode: 'html',
        htmlSanitizer: () => 42,
      }).warning,
    ).toBe('SANITIZER_BAD_OUTPUT');
  });
  it('F08 style elements carry the nonce; instance wins; none creates nothing', () => {
    expect(
      createAutoCompleteStyle('a{}', { globalNonce: 'g' })?.getAttribute(
        'nonce',
      ),
    ).toBe('g');
    expect(
      createAutoCompleteStyle('a{}', {
        cspNonce: 'i',
        globalNonce: 'g',
      })?.getAttribute('nonce'),
    ).toBe('i');
    expect(
      createAutoCompleteStyle('a{}', { styleInjection: 'none-external-css' }),
    ).toBeNull();
  });
  it('F09 trusted policy is lazy and delegates to the sanitizer', () => {
    const made: string[] = [];
    const factory = {
      createPolicy: (
        name: string,
        rules: { createHTML(h: string): string },
      ) => (
        made.push(name),
        { createHTML: (h: string) => rules.createHTML(h) }
      ),
    };
    const p = getAutoCompleteTrustedPolicy('war', (h) => h.toUpperCase(), factory);
    expect(p.created).toBe(false);
    expect(made).toEqual([]);
    expect(p.createHtml('a')).toBe('A');
    p.createHtml('b');
    expect(made).toEqual(['war']);
    expect(
      getAutoCompleteTrustedPolicy('x', (h) => h, null).createHtml('a'),
    ).toBeNull();
  });
  it('F16 redaction defaults to length, hash is salted, logger is silent by default', () => {
    expect(autoCompleteRedactQuery('secret')).toBe('[6 chars]');
    expect(autoCompleteRedactQuery('secret', 'none')).toBe('secret');
    expect(autoCompleteRedactQuery('q', 'hash', 'a')).not.toBe(
      autoCompleteRedactQuery('q', 'hash', 'b'),
    );
    const lines: unknown[] = [];
    const quiet = autoCompleteCreateLogger({ logger: (m, d) => lines.push(d) });
    quiet('search', { query: 'secret' });
    expect(lines).toEqual([]);
    const loud = autoCompleteCreateLogger({
      debug: true,
      logger: (m, d) => lines.push(d),
    });
    loud('search', { query: 'secret' });
    expect(lines).toEqual([{ query: '[6 chars]' }]);
  });
  it('F25 scoped cache hashes keys, expires and purges on scope change', () => {
    let t = 0;
    const c = autoCompleteScopedCache<string[]>({
      scopeKey: 'u1',
      ttlMs: 10,
      now: () => t,
    });
    c.set('berlin', ['a']);
    expect(c.get('berlin')).toEqual(['a']);
    expect(c.keys.join()).not.toContain('berlin');
    t = 11;
    expect(c.get('berlin')).toBeUndefined();
    c.set('x', ['b']);
    c.setScope('u2');
    expect(c.keys).toEqual([]);
    c.set('x', ['c']);
    c.purge();
    expect(c.get('x')).toBeUndefined();
  });
});
