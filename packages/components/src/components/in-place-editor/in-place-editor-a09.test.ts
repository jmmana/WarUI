import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import { display, shadowText } from './in-place-editor-testkit.js';

async function make(props: Record<string, unknown>): Promise<WarInPlaceEditor> {
  const s = document.createElement('war-in-place-editor');
  s.label = 'Name';
  s.value = 'Ada Lovelace';
  Object.assign(s, props);
  document.body.append(s);
  await s.updateComplete;
  return s;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A09 features', () => {
  it('INPL-A09-F01 Right-to-left mirroring', async () => {
    const s = await make({});
    s.parentElement?.setAttribute('dir', 'rtl');
    s.requestUpdate();
    await s.updateComplete;
    expect(s.shadowRoot?.querySelector('.kit')?.getAttribute('dir')).toBe(
      'rtl',
    );
  });

  it('INPL-A09-F02 Translatable strings', async () => {
    const s = await make({
      value: '',
      messages: { empty: 'Haga clic para editar', save: 'Guardar' },
      showButtons: true,
    });
    const label = display(s).getAttribute('aria-label');
    s.setMessages({ cancel: 'Cancelar' });
    s.startEdit();
    await s.updateComplete;
    expect(label).toContain('Haga clic para editar');
    expect(shadowText(s)).toContain('Guardar');
    expect(shadowText(s)).toContain('Cancelar');
  });

  it('INPL-A09-F03 Locale number formatting', async () => {
    const s = await make({ type: 'number', value: 1234567.891, locale: 'de' });
    await s.updateComplete;
    expect(s.displayValue).toBe('1.234.567,891');
  });

  it('INPL-A09-F04 Dates, times and calendars', async () => {
    const s = await make({
      type: 'date',
      value: '2026-12-12',
      locale: 'en',
      dateFormat: { dateStyle: 'long' },
      timeZone: 'UTC',
    });
    await s.updateComplete;
    expect(s.displayValue).toBe('December 12, 2026');
  });

  it('INPL-A09-F05 Bidirectional text', async () => {
    const s = await make({ bidi: 'isolate', value: 'Ada עברית' });
    await s.updateComplete;
    const isolated = s.shadowRoot?.querySelector('bdi')?.textContent;
    s.bidi = 'off';
    await s.updateComplete;
    expect(isolated).toBe('Ada עברית');
    expect(s.shadowRoot?.querySelector('bdi')).toBeNull();
  });

  it('INPL-A09-F06 Numbering systems and digits', async () => {
    const s = await make({
      type: 'number',
      value: 123,
      locale: 'en',
      numberingSystem: 'arab',
    });
    await s.updateComplete;
    expect(s.displayValue).toBe('١٢٣');
  });

  it('INPL-A09-F07 Plural-aware messages', async () => {
    const s = await make({
      messages: { count: '{count, plural, one {# item} other {# items}}' },
    });
    const one = s.msg('count', { count: 1 });
    const many = s.msg('count', { count: 3 });
    expect(one).toBe('1 item');
    expect(many).toBe('3 items');
  });

  it('INPL-A09-F08 Locale switching at run time', async () => {
    const s = await make({ type: 'number', value: 1234.5, locale: 'en' });
    const locales: string[] = [];
    s.addEventListener('war-localechange', (event) =>
      locales.push((event as CustomEvent<{ locale: string }>).detail.locale),
    );
    const before = s.displayValue;
    s.locale = 'de';
    await s.updateComplete;
    expect(before).toBe('1,234.5');
    expect(s.displayValue).toBe('1.234,5');
    expect(locales).toEqual(['de']);
  });

  it('INPL-A09-F09 Currency and unit localisation', async () => {
    const s = await make({
      type: 'number',
      value: 1500,
      currency: 'EUR',
      locale: 'de',
    });
    const money = s.displayValue;
    s.currency = '';
    s.unit = 'kilometer';
    s.unitSystem = 'imperial';
    s.value = 10;
    expect(money).toContain('1.500,00');
    expect(money).toContain('€');
    expect(s.displayValue).toContain('mi');
  });

  it('INPL-A09-F10 Locale-aware sorting and labels', async () => {
    const s = await make({
      locale: 'de',
      type: 'number',
      value: 1500000,
      abbreviate: true,
    });
    const sorted = s.sortLabels(['b', 'ä', 'a']);
    s.locale = 'en';
    expect(sorted).toEqual(['a', 'ä', 'b']);
    expect(s.displayValue).toBe('1.5M');
  });

  it('INPL-A09-F11 Pseudo-locale and layout testing', async () => {
    const s = await make({ pseudoLocale: true });
    const pseudo = s.msg('save');
    expect(pseudo).toBe('[Sávé~~]');
  });

  it('INPL-A09-F12 Vertical and complex scripts', async () => {
    const s = await make({ writingMode: 'vertical-rl', lineHeight: 2 });
    await s.updateComplete;
    const style =
      s.shadowRoot?.querySelector('.kit')?.getAttribute('style') ?? '';
    expect(style).toContain('writing-mode:vertical-rl');
    expect(style).toContain('line-height:2');
  });
});
