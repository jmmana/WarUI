import { describe, expect, it } from 'vitest';
import { createRuntimeLocale } from './runtime-locale.js';

const init = { locale: 'en-US', direction: 'ltr' as const, timeZone: 'UTC' };

describe('createRuntimeLocale', () => {
  it('changes locale and notifies once', () => {
    const l = createRuntimeLocale(init);
    const seen: string[] = [];
    l.localeChanged((s) => seen.push(s.locale));
    expect(l.setLocale('es-MX')).toBe(true);
    expect(l.setLocale('es-MX')).toBe(false);
    expect(seen).toEqual(['es-MX']);
  });
  it('recomputes derived state in a single pass for a batch', () => {
    const l = createRuntimeLocale(init);
    let n = 0;
    l.onRecompute(() => (n += 1));
    l.batch((x) => {
      x.setLocale('ar-EG');
      x.setDirection('rtl');
      x.setTimeZone('Africa/Cairo');
    });
    expect(n).toBe(1);
    expect(l.get()).toEqual({
      locale: 'ar-EG',
      direction: 'rtl',
      timeZone: 'Africa/Cairo',
    });
  });
  it('lets a before listener cancel the change', () => {
    const l = createRuntimeLocale(init);
    l.beforeLocaleChange((c) => c.cancel());
    expect(l.setLocale('fr-FR')).toBe(false);
    expect(l.get().locale).toBe('en-US');
  });
});
