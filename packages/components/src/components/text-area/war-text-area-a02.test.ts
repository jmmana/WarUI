import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaValidateDetail,
} from './war-text-area.js';

registerWarTextArea();

async function mount(
  htmlStr = '<war-text-area></war-text-area>',
): Promise<WarTextArea> {
  const container = document.createElement('div');
  container.innerHTML = htmlStr;
  document.body.append(container);
  const el = container.querySelector('war-text-area') as WarTextArea;
  await el.updateComplete;
  return el;
}

function getTextarea(el: WarTextArea): HTMLTextAreaElement {
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) throw new Error('Expected inner textarea');
  return ta;
}

function typeIn(ta: HTMLTextAreaElement, nextValue: string, caret?: number): void {
  ta.value = nextValue;
  const pos = caret ?? nextValue.length;
  ta.setSelectionRange(pos, pos);
  ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('WarTextArea (TEXTAREA-A02)', () => {
  describe('TEXTA-A02-F01 — Maximum length with counter', () => {
    it('shows live counter, enforces maxLength on paste/emoji/IME, and warns near limit', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area label="Bio" max-length="10" show-count></war-text-area>',
      );
      const ta = getTextarea(el);
      const counter = () => el.shadowRoot?.querySelector('[part="counter"]');

      expect(counter()?.textContent?.trim()).toBe('0 / 10');

      // 8 graphemes -> 80% warning threshold
      typeIn(ta, 'Hello! 👋🏽');
      await el.updateComplete;
      expect(counter()?.textContent?.trim()).toBe('8 / 10');
      expect(counter()?.classList.contains('warning')).toBe(true);
      vi.advanceTimersByTime(200);
      expect(document.body.querySelector('[data-war-live-region]')?.textContent).toBe(
        '2 of 10 remaining',
      );

      // Paste over limit: truncated cleanly at 10 graphemes without tearing emoji
      typeIn(ta, 'Hello! 👋🏽 world extra');
      await el.updateComplete;
      expect(el.value).toBe('Hello! 👋🏽 w');
      expect(ta.value).toBe('Hello! 👋🏽 w');
      expect(counter()?.textContent?.trim()).toBe('10 / 10');
      expect(counter()?.classList.contains('danger')).toBe(true);
      vi.advanceTimersByTime(200);
      expect(document.body.querySelector('[data-war-live-region]')?.textContent).toBe(
        'Maximum limit of 10 reached',
      );

      // IME composition waits for compositionend before enforcing limit
      ta.dispatchEvent(new CompositionEvent('compositionstart'));
      ta.value = 'Hello! 👋🏽 wnihao';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      await el.updateComplete;
      expect(el.value).toBe('Hello! 👋🏽 w');

      ta.value = 'Hello! 👋🏽 w你';
      ta.dispatchEvent(new CompositionEvent('compositionend'));
      await el.updateComplete;
      expect(el.value).toBe('Hello! 👋🏽 w');
    });
  });

  describe('TEXTA-A02-F02 — Character counting rules', () => {
    it('counts by grapheme, codepoint, utf16, or byte and documents the active rule', async () => {
      const sample = '👋🏽e\u0301\n';
      const el = await mount('<war-text-area show-count></war-text-area>');
      el.value = sample;
      await el.updateComplete;

      const counter = () => el.shadowRoot?.querySelector('[part="counter"]');

      // Default grapheme: 👋🏽 (1) + é (1) + \n (1) = 3
      expect(counter()?.textContent?.trim()).toBe('3');
      expect(counter()?.getAttribute('aria-label')).toContain('visible characters');

      // Codepoint: 👋 (1) + 🏽 (1) + e (1) + \u0301 (1) + \n (1) = 5
      el.countMode = 'codepoint';
      await el.updateComplete;
      expect(counter()?.textContent?.trim()).toBe('5');
      expect(counter()?.getAttribute('aria-label')).toContain('code points');

      // UTF-16: 👋🏽 (4) + e\u0301 (2) + \n (1) = 7
      el.countMode = 'utf16';
      await el.updateComplete;
      expect(counter()?.textContent?.trim()).toBe('7');
      expect(counter()?.getAttribute('aria-label')).toContain('UTF-16');

      // UTF-8 bytes: 👋🏽 (8) + e\u0301 (3) + \n (1) = 12
      el.countMode = 'byte';
      await el.updateComplete;
      expect(counter()?.textContent?.trim()).toBe('12');
      expect(counter()?.getAttribute('aria-label')).toContain('UTF-8 bytes');
    });
  });

  describe('TEXTA-A02-F03 — Word and line counts', () => {
    it('counts words, lines, reading time, URLs, and CJK text and links them via aria-describedby', async () => {
      const el = await mount(
        '<war-text-area show-count show-words show-lines></war-text-area>',
      );
      const ta = getTextarea(el);
      const counter = () => el.shadowRoot?.querySelector('[part="counter"]');

      expect(counter()?.textContent?.trim()).toBe(
        '0 · 0 words · 0 min read · 0 lines',
      );
      expect(ta.getAttribute('aria-describedby')).toContain(counter()!.id);

      typeIn(ta, 'Visit https://example.com/a/b\n日本語テスト');
      await el.updateComplete;
      const text = counter()?.textContent?.trim() ?? '';
      expect(text).toContain('< 1 min read');
      expect(text).toContain('2 lines');
      // 'Visit' (1) + URL (1) + CJK segments (>= 2)
      expect(text).toMatch(/\d+ words/);

      // 250 words -> 2 min read
      const manyWords = Array.from({ length: 250 }, () => 'word').join(' ');
      typeIn(ta, manyWords);
      await el.updateComplete;
      expect(counter()?.textContent).toContain('250 words');
      expect(counter()?.textContent).toContain('2 min read');
    });
  });

  describe('TEXTA-A02-F04 — Minimum length and required', () => {
    it('validates required and minLength, rejects whitespace-only, shows count against min, and resets cleanly', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area required min-length="10" show-count></war-text-area>',
      );
      const ta = getTextarea(el);
      expect(el.checkValidity()).toBe(false);
      // Not visibly errored before interaction in default 'input' timing
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();

      // Whitespace only fails required on blur
      typeIn(ta, '    ');
      ta.dispatchEvent(new FocusEvent('blur'));
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent?.trim()).toBe(
        'This field is required',
      );
      expect(ta.getAttribute('aria-invalid')).toBe('true');

      // Short text shows minimum length message and count vs min
      typeIn(ta, 'Short');
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent?.trim()).toBe(
        'Enter at least 10 characters (5/10)',
      );
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe(
        '5 / 10 min',
      );

      // Valid paste clears error
      typeIn(ta, 'Long enough review text');
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();
      expect(ta.hasAttribute('aria-invalid')).toBe(false);

      // Reset clears visual error back to untouched/pristine
      el.reset();
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A02-F05 — Hard and soft limits', () => {
    it('allows exceeding softLimit with overflow highlight and blocks at hardLimit', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area soft-limit="5" hard-limit="8" show-count></war-text-area>',
      );
      const ta = getTextarea(el);

      // Exceed soft limit via paste
      typeIn(ta, 'Hello!!');
      await el.updateComplete;
      expect(el.value).toBe('Hello!!');
      expect(el.checkValidity()).toBe(true); // soft limit warns, does not fail validity
      const overflowMark = el.shadowRoot?.querySelector(
        '[part="backdrop"] mark.hl-overflow',
      );
      expect(overflowMark?.textContent).toBe('!!');
      expect(
        el.shadowRoot?.querySelector('[part="warning"]')?.textContent,
      ).toContain('Over soft limit by 2');

      vi.advanceTimersByTime(200);
      expect(document.body.querySelector('[data-war-live-region]')?.textContent).toContain(
        'Over soft limit by 2',
      );

      // Blocked at hardLimit = 8
      typeIn(ta, 'Hello!!XYZ');
      await el.updateComplete;
      expect(el.value).toBe('Hello!!X');

      // Deleting back under softLimit clears overflow highlight
      typeIn(ta, 'Hello');
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="backdrop"]')).toBeNull();
      expect(el.shadowRoot?.querySelector('[part="warning"]')).toBeNull();
    });
  });

  describe('TEXTA-A02-F06 — Line and row limits', () => {
    it('blocks extra lines and overlong lines in block mode, and flags them in flag mode', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area max-lines="3" max-line-length="6" show-lines></war-text-area>',
      );
      const ta = getTextarea(el);

      // Paste 4 lines with an overlong line -> truncated in block mode + notice shown
      typeIn(ta, 'Line1\nTooLongLine\n\nExtra');
      await el.updateComplete;
      expect(el.value).toBe('Line1\nTooLon\n');
      expect(el.shadowRoot?.querySelector('[part="warning"]')?.textContent).toContain(
        'Maximum of 3 lines allowed',
      );

      // Switch to flag mode -> extra lines allowed and flagged as error
      el.lineLimitMode = 'flag';
      await el.updateComplete;
      typeIn(ta, 'A\nB\nC\nD');
      await el.updateComplete;
      expect(el.value).toBe('A\nB\nC\nD');
      expect(el.checkValidity()).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent).toContain(
        'Exceeds maximum of 3 lines (4/3)',
      );
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A02-F07 — Pattern and format rules', () => {
    it('evaluates declarative rules and pattern attribute with highlights and messages', async () => {
      const el = await mount(
        '<war-text-area pattern="[A-Za-z\\s:/.-]+" pattern-message="Only basic text allowed"></war-text-area>',
      );
      el.validators = [
        {
          id: 'no-links',
          mode: 'forbid',
          pattern: 'https?://\\S+',
          message: 'Links are not permitted',
        },
        {
          id: 'require-summary',
          mode: 'require',
          pattern: 'summary',
          message: 'Include the keyword "summary"',
        },
      ];
      await el.updateComplete;

      const ta = getTextarea(el);
      typeIn(ta, 'See https://example.com');
      await el.updateComplete;

      expect(el.checkValidity()).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent).toContain(
        'Links are not permitted',
      );
      const errorMark = el.shadowRoot?.querySelector(
        '[part="backdrop"] mark.hl-error',
      );
      expect(errorMark?.textContent).toBe('https://example.com');

      typeIn(ta, 'Executive summary ready');
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="backdrop"]')).toBeNull();
    });
  });

  describe('TEXTA-A02-F08 — Forbidden words and sanitising', () => {
    it('flags blocked words ignoring case and accents without false substring hits, and optionally sanitizes', async () => {
      const el = await mount('<war-text-area></war-text-area>');
      el.blocklist = ['spam', 'café'];
      await el.updateComplete;

      const ta = getTextarea(el);
      // 'spammier' should NOT match word 'spam'; 'SPÁM' and 'CAFE' should match
      typeIn(ta, 'Not spammier but SPÁM and CAFE!');
      await el.updateComplete;

      expect(el.checkValidity()).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent).toContain(
        '2 blocked terms found',
      );
      const marks = Array.from(
        el.shadowRoot?.querySelectorAll('[part="backdrop"] mark.hl-blocklist') ??
          [],
      ).map((m) => m.textContent);
      expect(marks).toEqual(['SPÁM', 'CAFE']);

      // Enable auto-sanitising
      el.sanitizeBlocklist = true;
      await el.updateComplete;
      typeIn(ta, 'Hello SPÁM world');
      await el.updateComplete;
      expect(el.value).toBe('Hello  world');
      expect(el.checkValidity()).toBe(true);
    });
  });

  describe('TEXTA-A02-F09 — Error and success messages', () => {
    it('renders linked error, warning, success, and hint messages with icons and configurable timing', async () => {
      const el = await mount(
        '<war-text-area validate-on="blur" hint="Keep it concise" success="Looks great" required></war-text-area>',
      );
      const ta = getTextarea(el);

      expect(el.shadowRoot?.querySelector('[part="hint"]')?.textContent?.trim()).toBe(
        'Keep it concise',
      );
      expect(el.shadowRoot?.querySelector('[part="success"]')?.textContent?.trim()).toBe(
        'Looks great',
      );
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();

      // Blur reveals required error and hides success
      ta.dispatchEvent(new FocusEvent('blur'));
      await el.updateComplete;
      const errorEl = el.shadowRoot?.querySelector('[part="error"]');
      expect(errorEl?.textContent?.trim()).toBe('This field is required');
      expect(errorEl?.querySelector('svg')).toBeTruthy();
      expect(el.shadowRoot?.querySelector('[part="success"]')).toBeNull();
      expect(ta.getAttribute('aria-describedby')).toContain(errorEl!.id);
      expect(ta.getAttribute('aria-describedby')).toContain(
        el.shadowRoot!.querySelector('[part="hint"]')!.id,
      );

      // Host error displays immediately
      el.error = 'Server rejected input';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent?.trim()).toBe(
        'Server rejected input',
      );
    });
  });

  describe('TEXTA-A02-F10 — Async validation', () => {
    it('debounces, shows busy marker, cancels outdated requests, and combines with local rules', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area debounce="100" min-length="3"></war-text-area>');
      const abortedSignals: AbortSignal[] = [];

      el.asyncValidator = (val, signal) => {
        abortedSignals.push(signal);
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve(
              val === 'Taken'
                ? { valid: false, message: 'Title already exists' }
                : { valid: true },
            );
          }, 200);
        });
      };
      await el.updateComplete;

      const ta = getTextarea(el);
      typeIn(ta, 'Taken');
      vi.advanceTimersByTime(100); // debounce fires -> request 1 in flight
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="busy"]')).toBeTruthy();
      expect(ta.getAttribute('aria-busy')).toBe('true');

      // User types newer value before request 1 finishes -> cancels request 1
      typeIn(ta, 'UniqueTitle');
      expect(abortedSignals[0]?.aborted).toBe(true);

      vi.advanceTimersByTime(100); // request 2 starts
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="busy"]')).toBeTruthy();

      vi.advanceTimersByTime(200); // request 2 resolves
      await vi.runAllTimersAsync();
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="busy"]')).toBeNull();
      expect(el.checkValidity()).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();

      // Now test taken title
      typeIn(ta, 'Taken');
      await vi.runAllTimersAsync();
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent?.trim()).toBe(
        'Title already exists',
      );
    });
  });

  describe('TEXTA-A02-F11 — Dirty, touched and pristine flags', () => {
    it('tracks dirty, touched, and pristine flags across user edits, programmatic updates, and reset without announcing flags', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area default-value="Initial" required validate-on="blur"></war-text-area>',
      );
      const ta = getTextarea(el);
      const events: WarTextAreaValidateDetail[] = [];
      el.addEventListener('war-text-area-validate', (e) =>
        events.push((e as CustomEvent<WarTextAreaValidateDetail>).detail),
      );

      expect(el.dirty).toBe(false);
      expect(el.pristine).toBe(true);
      expect(el.touched).toBe(false);
      expect(el.hasAttribute('data-pristine')).toBe(true);

      // Programmatic update marks dirty without marking touched
      el.setValue('Changed');
      await el.updateComplete;
      expect(el.dirty).toBe(true);
      expect(el.pristine).toBe(false);
      expect(el.touched).toBe(false);
      expect(el.hasAttribute('data-dirty')).toBe(true);

      // Clearing value & blurring sets touched and reveals required error
      typeIn(ta, '');
      ta.dispatchEvent(new FocusEvent('blur'));
      await el.updateComplete;
      expect(el.touched).toBe(true);
      expect(el.hasAttribute('data-touched')).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeTruthy();

      // Reset clears dirty and touched back to pristine
      el.reset();
      await el.updateComplete;
      expect(el.dirty).toBe(false);
      expect(el.pristine).toBe(true);
      expect(el.touched).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();
      expect(events.at(-1)?.pristine).toBe(true);

      // Flag transitions alone without error/reset do not announce state labels
      el.setValue('Next');
      await el.updateComplete;
      vi.advanceTimersByTime(200);
      expect(document.body.querySelector('[data-war-live-region]')?.textContent).not.toContain(
        'dirty',
      );
    });
  });

  describe('TEXTA-A02-F12 — Warnings and soft checks', () => {
    it('shows non-blocking warnings with suggestions and announces them politely', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area></war-text-area>');
      el.warnRules = [
        {
          id: 'all-caps',
          validate: (val) =>
            !(val.length >= 4 && /\p{Lu}/u.test(val) && !/\p{Ll}/u.test(val)),
          message: 'Message is in all capitals.',
          suggestion: 'Use sentence case for readability.',
        },
      ];
      await el.updateComplete;

      const ta = getTextarea(el);
      typeIn(ta, 'HELLO WORLD');
      await el.updateComplete;

      // Warnings never block validity or set aria-invalid
      expect(el.checkValidity()).toBe(true);
      expect(ta.hasAttribute('aria-invalid')).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();
      expect(el.shadowRoot?.querySelector('[part="warning"]')?.textContent).toContain(
        'Message is in all capitals. Use sentence case for readability.',
      );

      vi.advanceTimersByTime(200);
      expect(document.body.querySelector('[data-war-live-region]')?.textContent).toContain(
        'Message is in all capitals.',
      );

      // Static warn attribute also displays non-blocking note
      typeIn(ta, 'Hello world');
      el.warn = 'Draft saved locally';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="warning"]')?.textContent?.trim()).toBe(
        'Draft saved locally',
      );
      expect(el.checkValidity()).toBe(true);
    });
  });
});
