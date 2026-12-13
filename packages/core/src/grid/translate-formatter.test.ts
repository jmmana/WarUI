import { describe, expect, it } from 'vitest';
import { createTranslator } from './translate-formatter.js';

const catalog = {
  en: { 'status.active': 'Active', 'status.closed': 'Closed' },
  es: { 'status.active': 'Activo', 'status.closed': 'Cerrado' },
};

describe('createTranslator', () => {
  it('translates keys per locale with prefix and falls back to the key', () => {
    const t = createTranslator({ prefix: 'status.', catalog });
    expect(t.text('active', 'es-MX')).toBe('Activo');
    expect(t.text('missing', 'en')).toBe('missing');
    expect(t.text(null, 'en')).toBe('');
  });
  it('prefers the app translation function', () => {
    const t = createTranslator({ fn: (k, l) => `${l}:${k}` });
    expect(t.text('a', 'fr')).toBe('fr:a');
  });
  it('sorts, filters and exports by key or text', () => {
    const t = createTranslator({
      prefix: 'status.',
      catalog,
      sortBy: 'key',
      exportAs: 'key',
    });
    expect(t.sortValue('active', 'es')).toBe('active');
    expect(t.filterValue('active', 'es')).toBe('Activo');
    expect(t.exportValue('closed', 'es')).toBe('closed');
    expect(t.compare('closed', 'active', 'es')).toBeGreaterThan(0);
  });
});
