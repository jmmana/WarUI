import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  WarTextArea,
  abbreviateTextAreaLabel,
  formatTextAreaDate,
  formatTextAreaQuantity,
  getTextAreaLocaleWeekStart,
  registerWarTextArea,
  sortTextAreaLabels,
  toTextAreaPseudoLocale,
  truncateTextAreaBidiMiddle,
  type WarTextAreaLocaleChangeDetail,
} from './exports.js';
// Spanish is an explicit import: the text-area texts in `es`.
import './locales/es.js';

registerWarTextArea();

async function mount(
  htmlStr = '<war-text-area></war-text-area>',
  parent: HTMLElement = document.body,
): Promise<WarTextArea> {
  const container = document.createElement('div');
  container.innerHTML = htmlStr;
  parent.append(container);
  const el = container.querySelector('war-text-area') as WarTextArea;
  await el.updateComplete;
  return el;
}

function getTextarea(el: WarTextArea): HTMLTextAreaElement {
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) throw new Error('Expected inner textarea');
  return ta;
}

function combinedCssText(): string {
  return WarTextArea.styles
    .map((s) => ('cssText' in s ? s.cssText : ''))
    .join('\n');
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

describe('WarTextArea (TEXTAREA-A09)', () => {
  describe('TEXTA-A09-F01 — Right-to-left mirroring', () => {
    it('mirrors layout, inherits direction, supports dir=auto, and moves arrow keys by direction', async () => {
      const rtl = await mount(
        '<war-text-area dir="rtl" label="ملاحظات" history-controls find-enabled></war-text-area>',
      );
      expect(rtl.resolvedDirection).toBe('rtl');
      expect(rtl.shadowRoot?.querySelector('[part="base"]')?.getAttribute('dir')).toBe('rtl');
      expect(getTextarea(rtl).getAttribute('dir')).toBe('rtl');

      // Inherited direction from ancestor
      const wrapper = document.createElement('div');
      wrapper.setAttribute('dir', 'rtl');
      document.body.append(wrapper);
      const inherited = await mount('<war-text-area label="Inherited"></war-text-area>', wrapper);
      expect(inherited.resolvedDirection).toBe('rtl');
      expect(inherited.shadowRoot?.querySelector('[part="base"]')?.getAttribute('dir')).toBe('rtl');

      // dir="auto" detects first strong letter and adapts on mixed/updated content
      const autoEl = await mount(
        '<war-text-area dir="auto" value="مرحبا WarUI 2026"></war-text-area>',
      );
      expect(autoEl.resolvedDirection).toBe('rtl');
      autoEl.value = 'Hello مرحبا';
      await autoEl.updateComplete;
      expect(autoEl.resolvedDirection).toBe('ltr');

      // Toolbar arrow navigation mirrors in RTL
      const undoBtn = rtl.shadowRoot?.querySelector('[part="undo-button"]') as HTMLButtonElement;
      const findBtn = rtl.shadowRoot?.querySelector('[part="find-button"]') as HTMLButtonElement;
      const toolbar = rtl.shadowRoot?.querySelector('[part="toolbar"]') as HTMLElement;
      undoBtn.disabled = false;
      findBtn.focus();
      expect(rtl.shadowRoot?.activeElement).toBe(findBtn);
      toolbar.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
      );
      expect(rtl.shadowRoot?.activeElement).toBe(undoBtn);

      // Language tab arrow keys mirror in RTL
      rtl.languages = ['ar', 'en'];
      await rtl.updateComplete;
      const arTab = rtl.shadowRoot?.querySelector('[data-lang-code="ar"]') as HTMLButtonElement;
      arTab.focus();
      const tabStrip = arTab.closest('[role="tablist"]') as HTMLElement;
      tabStrip.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
      );
      await rtl.updateComplete;
      expect(rtl.activeLanguage).toBe('en');

      // CSS uses logical properties and includes RTL icon/resize mirroring rules
      const css = combinedCssText();
      expect(css).toContain("[part='base'][dir='rtl'] ::slotted([data-war-mirror])");
      expect(css).not.toMatch(/(margin|padding)-(left|right)|\b(left|right):/);
    });
  });

  describe('TEXTA-A09-F02 — Translatable strings', () => {
    it('supports global WarTextArea.setMessages, per-instance messages, invalid template reporting, and Spanish catalog', async () => {
      const rejected = WarTextArea.setMessages('fr', {
        textAreaField: 'Champ texte',
        textAreaUndo: 'Annuler',
        badTemplate: { type: 'plural', argument: 'count', variants: {} },
      });
      expect(Object.keys(rejected)).toEqual(['badTemplate']);

      const el = await mount('<war-text-area locale="it" history-controls></war-text-area>');
      expect(el.shadowRoot?.querySelector('[part="undo-button"]')?.getAttribute('aria-label')).toBe(
        'Undo',
      );

      // Registering new locale updates already-mounted instances
      WarTextArea.setMessages('it', { textAreaUndo: 'Annulla' });
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="undo-button"]')?.getAttribute('aria-label')).toBe(
        'Annulla',
      );

      // Missing keys fall back to English
      expect(
        el.shadowRoot?.querySelector('[part="redo-button"]')?.getAttribute('aria-label'),
      ).toBe('Redo');

      // Instance messages / setMessages() override global catalog
      el.locale = 'fr';
      await el.updateComplete;
      expect(getTextarea(el).getAttribute('aria-label')).toBe('Champ texte');
      el.setMessages({ textAreaUndo: 'Revenir' });
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="undo-button"]')?.getAttribute('aria-label')).toBe(
        'Revenir',
      );

      // Spanish built-in catalog from document lang
      document.documentElement.lang = 'es';
      const esEl = await mount('<war-text-area history-controls></war-text-area>');
      await vi.waitFor(() => {
        expect(
          esEl.shadowRoot?.querySelector('[part="undo-button"]')?.getAttribute('aria-label'),
        ).toBe('Deshacer');
      });
    });
  });

  describe('TEXTA-A09-F03 — Locale number formatting', () => {
    it('formats counts by locale and numberFormat with compact notation and safe fallbacks', async () => {
      document.documentElement.lang = 'en';
      const el = await mount('<war-text-area label="Notes" show-count></war-text-area>');
      el.value = 'x'.repeat(1500);
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('1,500');

      el.locale = 'de';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('1.500');
      expect(
        el.shadowRoot?.querySelector('[part="counter"]')?.getAttribute('aria-label'),
      ).toContain('1.500');

      // Compact notation localized
      el.numberFormat = { notation: 'compact' };
      el.locale = 'en';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('1.5K');

      el.locale = 'es';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toMatch(
        /^1,5\s?mil$/,
      );

      // Edge cases: negative, very large, invalid locale & unsafe numberFormat fall back cleanly
      expect(el.formatNumber(-1234567)).toContain('1');
      el.locale = 'not-a-valid-locale!!!';
      el.numberFormat = { style: 'currency' };
      await el.updateComplete;
      expect(el.effectiveLocale).toBe('en');
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('1,500');
    });
  });

  describe('TEXTA-A09-F04 — Dates, times and calendars', () => {
    it('formats dates with locale, calendar, timeZone, save timestamps, and regional week starts', async () => {
      const el = await mount(
        '<war-text-area label="Schedule" locale="ar-SA" calendar="islamic-umalqura" time-zone="Asia/Riyadh" date="2026-12-06T12:00:00Z"></war-text-area>',
      );
      expect(el.formattedDate).toBeTruthy();
      expect(el.shadowRoot?.querySelector('[part="date"]')?.textContent?.trim()).toBe(
        el.formattedDate,
      );
      expect(el.weekStart).toBe(7);
      expect(getTextAreaLocaleWeekStart('de-DE')).toBe(1);

      const jp = formatTextAreaDate('2026-12-06T12:00:00Z', {
        locale: 'ja-JP',
        calendar: 'japanese',
        timeZone: 'Asia/Tokyo',
        dateFormat: { dateStyle: 'full' },
      });
      expect(jp).toBeTruthy();

      // Save indicator uses configured timeZone / dateFormat
      el.locale = 'en-US';
      el.calendar = 'gregory';
      el.timeZone = 'UTC';
      el.dateFormat = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
      el.saveState = 'saved';
      el.savedAt = Date.parse('2026-12-06T12:00:00Z');
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="save-indicator"]')?.textContent).toContain('2026');

      // Invalid calendar / timeZone / date fall back safely
      expect(
        formatTextAreaDate('2026-12-06T12:00:00Z', {
          locale: 'en-US',
          calendar: 'bogus-cal',
          timeZone: 'Invalid/Zone',
        }),
      ).toContain('2026');
      expect(formatTextAreaDate('not-a-date', { locale: 'en-US' })).toBeUndefined();
    });
  });

  describe('TEXTA-A09-F05 — Bidirectional text', () => {
    it('isolates mixed-direction labels without altering text and truncates safely in the middle', async () => {
      const mixed = 'مرحبا WarUI (2026)!';
      const el = await mount(`<war-text-area label="${mixed}" hint="123 (RTL/LTR)"></war-text-area>`);
      const labelEl = el.shadowRoot?.querySelector('[part="label"]');
      const hintEl = el.shadowRoot?.querySelector('[part="hint"]');
      expect(labelEl?.getAttribute('data-bidi')).toBe('isolate');
      expect(labelEl?.getAttribute('dir')).toBe('auto');
      expect(hintEl?.getAttribute('data-bidi')).toBe('isolate');
      expect(el.label).toBe(mixed);

      el.bidi = 'plaintext';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="label"]')?.getAttribute('data-bidi')).toBe(
        'plaintext',
      );

      el.isolate = false;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="label"]')?.getAttribute('data-bidi')).toBe('none');
      expect(el.shadowRoot?.querySelector('[part="label"]')?.hasAttribute('dir')).toBe(false);

      el.bidi = 'invalid-mode' as never;
      await el.updateComplete;
      expect(el.bidi).toBe('isolate');

      // Middle truncation never splits surrogate pairs or combining marks
      const truncated = truncateTextAreaBidiMiddle('👩🏽‍💻 Internationalization (2026)', 12, 'en');
      expect(truncated).toContain('…');
      expect(truncated.endsWith('(2026)') || truncated.endsWith('2026)')).toBe(true);
    });
  });

  describe('TEXTA-A09-F06 — Numbering systems and digits', () => {
    it('renders native digits while keeping plain JS numbers and normalizes mixed input digits', async () => {
      const el = await mount(
        '<war-text-area label="Digits" locale="ar" numbering-system="arab" show-count line-numbers max-length="١٢" rows="٤" value="Line 1\nLine 2"></war-text-area>',
      );
      expect(el.maxLength).toBe(12);
      expect(el.rows).toBe(4);
      expect(typeof el.maxLength).toBe('number');
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('١٣ / ١٢');
      const gutterLines = el.shadowRoot?.querySelectorAll('[part="gutter-line"] [part="line"]');
      expect(gutterLines?.[0]?.textContent?.trim()).toBe('١');
      expect(gutterLines?.[1]?.textContent?.trim()).toBe('٢');

      // Devanagari digits
      el.numberingSystem = 'deva';
      el.value = '12345';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('५ / १२');

      // Mixed digit normalization helper preserves non-digits
      expect(el.normalizeInputDigits('Order ١٢३ / १४5')).toBe('Order 123 / 145');

      // Unsupported numbering system falls back safely
      el.locale = 'en';
      el.numberingSystem = 'zzzz';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim()).toBe('5 / 12');
    });
  });

  describe('TEXTA-A09-F07 — Plural-aware messages', () => {
    it('evaluates Polish and zero/negative plural templates, validates templates, and falls back', async () => {
      const el = await mount('<war-text-area label="Items" locale="pl"></war-text-area>');
      el.messageFormat = {
        type: 'plural',
        argument: 'count',
        variants: {
          '=0': 'brak znaków',
          one: '# znak',
          few: '# znaki',
          many: '# znaków',
          other: '# znaku',
        },
      };

      const checkCount = async (len: number): Promise<string | undefined> => {
        el.value = 'a'.repeat(len);
        await el.updateComplete;
        return el.shadowRoot?.querySelector('[part="counter"]')?.textContent?.trim();
      };

      expect(await checkCount(0)).toBe('brak znaków');
      expect(await checkCount(1)).toBe('1 znak');
      expect(await checkCount(3)).toBe('3 znaki');
      expect(await checkCount(5)).toBe('5 znaków');
      expect(await checkCount(22)).toBe('22 znaki');
      expect(el.pluralCategory(5)).toBe('many');
      expect(el.formatMessageTemplate(el.messageFormat, { count: -3 })).toContain('-3');

      // Missing categories fall back to `other`; invalid templates are ignored
      el.messageFormat = {
        type: 'plural',
        argument: 'count',
        variants: { other: '# x' },
      };
      expect(await checkCount(5)).toBe('5 x');

      el.messageFormat = 'broken {count';
      await el.updateComplete;
      expect(el.messageFormat).toBeUndefined();
    });
  });

  describe('TEXTA-A09-F08 — Locale switching at run time', () => {
    it('updates texts and direction while keeping value, state, focus, and coalescing rapid changes', async () => {
      const el = await mount(
        '<war-text-area label="Draft" locale="en" show-count value="Preserved text"></war-text-area>',
      );
      const ta = getTextarea(el);
      ta.focus();
      el.value = 'a'.repeat(1500);
      await el.updateComplete;

      const events: WarTextAreaLocaleChangeDetail[] = [];
      el.addEventListener('war-text-area-localechange', (e: Event) => {
        events.push((e as CustomEvent<WarTextAreaLocaleChangeDetail>).detail);
      });

      // Rapid switches coalesce into a single event
      el.locale = 'fr';
      el.locale = 'de';
      el.locale = 'ar';
      await el.updateComplete;

      expect(events).toHaveLength(1);
      expect(events[0]).toEqual({
        locale: 'ar',
        previous: 'en',
        direction: 'rtl',
      });
      expect(el.resolvedDirection).toBe('rtl');
      expect(el.dirty).toBe(true);
      expect(el.value.length).toBe(1500);
      expect(el.shadowRoot?.activeElement).toBe(ta);

      // Invalid locale falls back without firing event
      const invalidEl = await mount('<war-text-area label="Fallback"></war-text-area>');
      const invalidEvents: WarTextAreaLocaleChangeDetail[] = [];
      invalidEl.addEventListener('war-text-area-localechange', (e: Event) => {
        invalidEvents.push((e as CustomEvent<WarTextAreaLocaleChangeDetail>).detail);
      });
      invalidEl.locale = '###';
      await invalidEl.updateComplete;
      expect(invalidEl.effectiveLocale).toBe('en');
      expect(invalidEvents).toHaveLength(0);

      // Document lang change triggers update + event
      document.documentElement.lang = 'es';
      await vi.waitFor(() => {
        expect(invalidEvents.at(-1)?.locale).toBe('es');
      });
    });
  });

  describe('TEXTA-A09-F09 — Currency and unit localisation', () => {
    it('formats currency and metric/imperial units with spoken long names and safe fallbacks', async () => {
      const el = await mount(
        '<war-text-area label="Budget" locale="de-DE" currency="EUR" show-count value="12345"></war-text-area>',
      );
      const counter = () => el.shadowRoot?.querySelector('[part="counter"]');
      expect(counter()?.textContent).toContain('€');
      expect(counter()?.getAttribute('aria-label')).toContain('Euro');

      // Unit + metric vs imperial conversion
      el.currency = '';
      el.locale = 'en-US';
      el.unit = 'kilometer';
      el.unitSystem = 'metric';
      el.value = '1234567890';
      await el.updateComplete;
      expect(counter()?.textContent).toMatch(/km/i);
      expect(counter()?.getAttribute('aria-label')).toMatch(/kilometers/i);

      el.unitSystem = 'imperial';
      await el.updateComplete;
      expect(counter()?.textContent).toMatch(/mi/i);
      expect(counter()?.getAttribute('aria-label')).toMatch(/miles/i);

      // Unknown currency/unit falls back to plain localized number
      expect(
        formatTextAreaQuantity(42, { locale: 'en-US', currency: 'NOPE' }),
      ).toBe('42');
    });
  });

  describe('TEXTA-A09-F10 — Locale-aware sorting and labels', () => {
    it('sorts labels using locale collation rules and abbreviates labels grapheme-safely', async () => {
      // In Swedish, 'z' precedes 'ä' and 'ö'
      const svSorted = sortTextAreaLabels(['ö', 'z', 'ä', 'a'], 'sv-SE');
      expect(svSorted).toEqual(['a', 'z', 'ä', 'ö']);

      const el = await mount(
        '<war-text-area label="Internationalization 👩🏽‍💻" abbreviate="10" locale="es-ES"></war-text-area>',
      );
      el.collator = { sensitivity: 'base' };
      expect(el.sortLabels(['Zebra', 'Álvaro', 'Apple'])).toEqual(['Álvaro', 'Apple', 'Zebra']);

      const labelEl = el.shadowRoot?.querySelector('[part="label"]');
      expect(labelEl?.textContent?.trim()).toBe('Internati…');
      expect(labelEl?.getAttribute('title')).toBe('Internationalization 👩🏽‍💻');
      expect(abbreviateTextAreaLabel('Short', 10, 'en')).toBe('Short');
    });
  });

  describe('TEXTA-A09-F11 — Pseudo-locale and layout testing', () => {
    it('expands visible text and marks untranslated strings without polluting assistive labels', async () => {
      const pseudo = toTextAreaPseudoLocale('Design');
      expect(pseudo.startsWith('[')).toBe(true);
      expect(pseudo.length).toBeGreaterThan('Design'.length);

      const el = await mount(
        '<war-text-area label="Design system" placeholder="Type notes" locale="ja" pseudo-locale show-count></war-text-area>',
      );
      const labelEl = el.shadowRoot?.querySelector('[part="label"]');
      expect(labelEl?.textContent?.trim()).toContain('[');
      expect(getTextarea(el).getAttribute('placeholder')).toContain('[');
      // Untranslated key in 'ja' is explicitly marked visually
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent).toContain(
        '!UNTRANSLATED',
      );
      // Assistive descriptions stay clean (test mode is not announced as content)
      expect(el.accessibleName).toBe('Design system');
      expect(
        el.shadowRoot?.querySelector('[part="counter"]')?.getAttribute('aria-label'),
      ).not.toContain('!UNTRANSLATED');
    });
  });

  describe('TEXTA-A09-F12 — Vertical and complex scripts', () => {
    it('supports vertical writing modes, protects tall scripts from clipping, and validates invalid modes', async () => {
      const el = await mount(
        '<war-text-area label="縦書きテキスト" writing-mode="vertical-rl" value="日本語の文章"></war-text-area>',
      );
      expect(el.writingMode).toBe('vertical-rl');
      const base = el.shadowRoot?.querySelector('[part="base"]');
      expect(base?.getAttribute('data-writing-mode')).toBe('vertical-rl');
      expect(base?.classList.contains('writing-vertical-rl')).toBe(true);

      // Tall script auto line-height protection when explicit lineHeight is unset
      const hi = await mount(
        '<war-text-area label="अंतर्राष्ट्रीयकरण" value="ไทย العربية"></war-text-area>',
      );
      expect(getTextarea(hi).style.getPropertyValue('--_line-height')).toBe('1.75');

      // Explicit lineHeight overrides default
      hi.lineHeight = '2';
      await hi.updateComplete;
      expect(getTextarea(hi).style.getPropertyValue('--_line-height')).toBe('2');

      // Invalid writing-mode falls back cleanly
      el.setAttribute('writing-mode', 'diagonal-bogus');
      await el.updateComplete;
      expect(el.writingMode).toBe('horizontal-tb');
    });
  });
});
