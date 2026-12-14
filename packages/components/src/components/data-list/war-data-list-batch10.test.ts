import { describe, expect, it } from 'vitest';
import {
  createFormatters,
  defaultMessages,
  detectDirection,
  formatMessage,
  getMessageKeys,
  isolateText,
  localeChain,
  localeDirection,
  pseudoLocalize,
  relativeParts,
  WarDataListMessages,
} from './i18n.js';
import {
  auditItems,
  bindingId,
  findConflicts,
  focusFallbackIndex,
  isCharacterShortcut,
  itemPosition,
  itemRoleFor,
  matchesBinding,
  navigate,
  parseBinding,
  viewportPageStep,
  WarDataListAnnouncer,
  WarDataListTypeAhead,
} from './a11y.js';

describe('i18n helpers', () => {
  it('lists keys and builds fallback chains', () => {
    expect(getMessageKeys()).toContain('selection.count');
    expect(localeChain('es-MX', 'fr')).toEqual(['es-MX', 'es', 'fr', 'en']);
    expect(localeChain('en')).toEqual(['en']);
  });
  it('resolves through the chain and records missing keys', () => {
    const registry = new WarDataListMessages();
    registry.register('es', { loading: 'Cargando' });
    expect(registry.resolve('loading', 'es-MX').text).toBe('Cargando');
    expect(registry.resolve('retry', 'es').text).toBe('Retry');
    expect(registry.resolve('retry', 'es').missing).toBe(true);
    expect(registry.resolve('nope', 'es').text).toBe('nope');
    expect(registry.missing.has('es:nope')).toBe(true);
    expect(
      registry.resolve('loading', 'es', { overrides: { loading: 'Wait' } })
        .text,
    ).toBe('Wait');
  });
  it('formats placeholders, plurals and selects', () => {
    expect(formatMessage('Hi {name}', { name: 'Ana' })).toBe('Hi Ana');
    expect(formatMessage('Hi {missing}', {})).toBe('Hi {missing}');
    const plural = defaultMessages['selection.count']!;
    expect(formatMessage(plural, { count: 0 })).toBe('No items selected');
    expect(formatMessage(plural, { count: 1 })).toBe('1 item selected');
    expect(formatMessage(plural, { count: 1200 }, 'en')).toBe(
      '1,200 items selected',
    );
    expect(
      formatMessage('{g, select, f {She} m {He} other {They}} left', {
        g: 'm',
      }),
    ).toBe('He left');
    expect(
      formatMessage('{g, select, f {She} other {They}} left', { g: 'x' }),
    ).toBe('They left');
    expect(
      formatMessage(
        '{n, plural, one {# книга} few {# книги} other {# книг}}',
        { n: 3 },
        'ru',
      ),
    ).toBe('3 книги');
  });
  it('formats numbers, dates, currency and relative time', () => {
    const en = createFormatters('en');
    expect(en.number(1234.5)).toBe('1,234.5');
    expect(createFormatters('de').number(1234.5)).toBe('1.234,5');
    expect(en.currency(5, 'USD')).toBe('$5.00');
    expect(
      createFormatters('en', { timeZone: 'UTC' }).date(Date.UTC(2026, 0, 2), {
        dateStyle: 'medium',
      }),
    ).toBe('Jan 2, 2026');
    expect(en.date('nonsense')).toBe('');
    const now = Date.UTC(2026, 0, 2);
    expect(en.relative(now - 3_600_000, { now })).toBe('1 hour ago');
    expect(en.relative(now + 86_400_000, { now })).toBe('tomorrow');
    expect(relativeParts(-45_000)).toEqual({ value: -45, unit: 'second' });
  });
  it('handles direction and bidi isolation', () => {
    expect(localeDirection('ar')).toBe('rtl');
    expect(localeDirection('en-US')).toBe('ltr');
    expect(detectDirection('שלום')).toBe('rtl');
    expect(detectDirection('123 abc')).toBe('ltr');
    expect(isolateText('x', 'rtl')).toBe('⁧x⁩');
  });
  it('pseudo-localises without touching placeholders', () => {
    const text = pseudoLocalize('Hello {name}', {
      expansion: 0.5,
      forceRtl: false,
    });
    expect(text.startsWith('[H')).toBe(true);
    expect(text).toContain('{name}');
    expect(text.length).toBeGreaterThan('Hello {name}'.length);
    expect(pseudoLocalize('a', { forceRtl: true }).startsWith('‮')).toBe(true);
    expect(
      formatMessage(pseudoLocalize(defaultMessages['selection.count']!), {
        count: 2,
      }),
    ).toContain('2');
  });
});

describe('a11y helpers', () => {
  it('maps roles and positions', () => {
    expect(itemRoleFor('listbox')).toBe('option');
    expect(itemRoleFor('grid')).toBe('row');
    expect(itemRoleFor('feed')).toBe('article');
    expect(itemRoleFor('list')).toBe('listitem');
    expect(itemPosition(2, 10)).toEqual({ posinset: 3, setsize: 10 });
    expect(itemPosition(2, 10, true).setsize).toBe(-1);
  });
  it('navigates with orientation, rtl, wrap and paging', () => {
    expect(navigate(0, 'ArrowDown', { count: 5 })).toBe(1);
    expect(navigate(4, 'ArrowDown', { count: 5 })).toBe(4);
    expect(navigate(4, 'ArrowDown', { count: 5, wrap: true })).toBe(0);
    expect(navigate(0, 'ArrowUp', { count: 5, wrap: true })).toBe(4);
    expect(
      navigate(1, 'ArrowRight', {
        count: 5,
        orientation: 'horizontal',
        dir: 'rtl',
      }),
    ).toBe(0);
    expect(
      navigate(1, 'ArrowLeft', {
        count: 5,
        orientation: 'horizontal',
        dir: 'rtl',
      }),
    ).toBe(2);
    expect(navigate(3, 'Home', { count: 5 })).toBe(0);
    expect(navigate(3, 'End', { count: 5 })).toBe(4);
    expect(navigate(0, 'PageDown', { count: 50, pageStep: 10 })).toBe(10);
    expect(navigate(3, 'PageUp', { count: 50, pageStep: 10 })).toBe(0);
    expect(navigate(0, 'x', { count: 5 })).toBe(0);
    expect(navigate(0, 'ArrowDown', { count: 0 })).toBe(-1);
    expect(viewportPageStep(400, 40)).toBe(9);
  });
  it('type-ahead matches prefixes, cycles repeats and resets', () => {
    const texts = ['Apple', 'Avocado', 'Banana', 'Blueberry'];
    const typeAhead = new WarDataListTypeAhead(500);
    typeAhead.push('b', 1000);
    expect(typeAhead.match(texts, 0)).toBe(2);
    typeAhead.push('l', 1100);
    expect(typeAhead.match(texts, 2)).toBe(3);
    typeAhead.push('x', 5000);
    expect(typeAhead.match(texts, 0)).toBe(-1);
    const again = new WarDataListTypeAhead();
    again.push('a', 1);
    again.push('a', 2);
    expect(again.match(texts, 0)).toBe(1);
  });
  it('picks a fallback focus target', () => {
    expect(focusFallbackIndex([1, 2, 3], 2, [1, 3], 'previous')).toBe(0);
    expect(focusFallbackIndex([1, 2, 3], 2, [1, 3], 'next')).toBe(1);
    expect(focusFallbackIndex([1, 2, 3], 2, [1, 3], 'first')).toBe(0);
    expect(focusFallbackIndex([1, 2, 3], 2, [1, 3], 'container')).toBe(-1);
    expect(focusFallbackIndex([1, 2], 2, [], 'next')).toBe(-1);
  });
  it('debounces and dedupes announcements', () => {
    const announcer = new WarDataListAnnouncer(100);
    announcer.announce('Loaded');
    expect(announcer.flush(1000)?.message).toBe('Loaded');
    announcer.announce('Loaded');
    expect(announcer.flush(1050)).toBeUndefined();
    expect(announcer.flush(1200)?.message).toBe('Loaded​');
    announcer.announce('polite');
    announcer.announce('urgent', 'assertive');
    announcer.announce('later', 'polite');
    expect(announcer.flush(1210)?.message).toBe('urgent');
    announcer.disabled = true;
    announcer.announce('muted');
    expect(announcer.flush(9999, true)).toBeUndefined();
  });
  it('parses bindings, matches events and finds conflicts', () => {
    const binding = parseBinding('Ctrl+Shift+K');
    expect(bindingId(binding)).toBe('Ctrl+Shift+k');
    expect(
      matchesBinding(binding, {
        key: 'K',
        ctrlKey: true,
        altKey: false,
        shiftKey: true,
        metaKey: false,
      }),
    ).toBe(true);
    expect(
      matchesBinding(binding, {
        key: 'k',
        ctrlKey: true,
        altKey: false,
        shiftKey: false,
        metaKey: false,
      }),
    ).toBe(false);
    expect(isCharacterShortcut(parseBinding('x'))).toBe(true);
    expect(isCharacterShortcut(parseBinding('Alt+x'))).toBe(false);
    expect(findConflicts({ a: 'Ctrl+K', b: 'ctrl+k', c: 'Alt+K' })).toEqual([
      { binding: 'Ctrl+k', actions: ['a', 'b'] },
    ]);
  });
  it('audits rendered items', () => {
    const good = {
      role: 'listitem',
      name: 'One',
      tabindex: '0',
      width: 100,
      height: 30,
      label: 'One',
    };
    expect(auditItems([good]).passed).toBe(true);
    const report = auditItems(
      [
        { ...good, name: '', width: 10, height: 10, tabindex: '-1' },
        { ...good, tabindex: '-1', role: 'x' },
      ],
      { expectRole: 'listitem' },
    );
    expect(report.issues.map((i) => i.rule).sort()).toEqual([
      'focusable',
      'name',
      'role',
      'target-size',
    ]);
  });
});
