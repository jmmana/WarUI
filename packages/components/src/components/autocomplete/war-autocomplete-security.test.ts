import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteBudgetedFilter,
  autoCompleteDetectPii,
  autoCompleteSanitizePaste,
  autoCompleteSecurityReport,
  autoCompleteSpoofCheck,
  autoCompleteTruncateGraphemes,
  autoCompleteUrlAllowed,
  autoCompleteValidateRanges,
} from './autocomplete-security.js';
import { WarAutocomplete } from './war-autocomplete.js';

describe('security helpers', () => {
  it('F18-F21 paste pipeline strips, limits and runs custom steps', () => {
    const r = autoCompleteSanitizePaste('a​b‮c\u0007\nd', { maxLength: 100 });
    expect(r.text).toBe('abc d');
    expect(r.notes).toEqual(['newlines', 'control', 'zero-width', 'bidi']);
    expect(
      autoCompleteSanitizePaste('x'.repeat(10), {
        maxLength: 4,
        overflow: 'reject',
      }).text,
    ).toBeNull();
    expect(autoCompleteSanitizePaste('abcdef', { maxLength: 3 }).text).toBe(
      'abc',
    );
    expect(
      autoCompleteSanitizePaste('sk-secret', {
        steps: [(t) => (t.startsWith('sk-') ? null : t)],
      }).text,
    ).toBeNull();
  });
  it('F20 truncation never splits a grapheme', () => {
    expect(autoCompleteTruncateGraphemes('éé', 2)).toBe('é');
  });
  it('F13 PII detectors include Luhn and IBAN checks', () => {
    expect(autoCompleteDetectPii('a@b.co')).toEqual(['email']);
    expect(autoCompleteDetectPii('4242 4242 4242 4242')).toEqual(['card']);
    expect(autoCompleteDetectPii('4242 4242 4242 4241')).toEqual([]);
    expect(autoCompleteDetectPii('GB82 WEST 1234 5698 7654 32')).toEqual([
      'iban',
    ]);
    expect(autoCompleteDetectPii('+1 415 555 0100')).toEqual(['phone']);
    expect(autoCompleteDetectPii('apple pie')).toEqual([]);
  });
  it('F22 spoof flags mixed scripts and exposes bidi controls', () => {
    expect(autoCompleteSpoofCheck('pаypal').mixedScripts).toBe(true);
    expect(autoCompleteSpoofCheck('paypal').mixedScripts).toBe(false);
    expect(autoCompleteSpoofCheck('a‮b').visible).toBe('a<U+202E>b');
  });
  it('F23 ranges are clamped and merged', () => {
    expect(
      autoCompleteValidateRanges(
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
    expect(autoCompleteUrlAllowed('https://a.test')).toBe(true);
    expect(autoCompleteUrlAllowed('/local')).toBe(true);
    expect(autoCompleteUrlAllowed('java\tscript:alert(1)')).toBe(false);
    expect(autoCompleteUrlAllowed('data:text/html,x')).toBe(false);
  });
  it('F24 budgeted filter stops when the time runs out', () => {
    let t = 0;
    const r = autoCompleteBudgetedFilter(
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
      autoCompleteSecurityReport({ renderMode: 'html', maxQueryLength: 50 }),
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
