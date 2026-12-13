/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import { WarDataList } from './war-data-list.js';

const items = [
  { id: 1, name: 'Apple' },
  { id: 2, name: 'Avocado' },
  { id: 3, name: 'Banana' },
];
const create = (props: Record<string, unknown> = {}) => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.items = items;
  Object.assign(list, props);
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
});

describe('war-data-list accessibility', () => {
  it('switches item roles per ariaRole and reports positions', async () => {
    const list = create({ ariaRole: 'listbox', selectionMode: 'multiple' });
    await settle(list);
    const root = list.shadowRoot!;
    expect(root.querySelectorAll('[role="option"]').length).toBe(3);
    expect(
      root
        .querySelector('[role="listbox"]')!
        .getAttribute('aria-multiselectable'),
    ).toBe('true');
    expect(list.getAriaRole()).toBe('listbox');
    expect(list.getItemPosition(2)).toEqual({ posinset: 2, setsize: 3 });
    list.unknownTotal = true;
    expect(list.getItemPosition(2)?.setsize).toBe(-1);
  });
  it('moves focus with type-ahead and paging keys', async () => {
    const list = create({ typeAhead: true });
    await settle(list);
    const first =
      list.shadowRoot!.querySelector<HTMLElement>('[data-index="0"]')!;
    const seen: unknown[] = [];
    list.addEventListener('typeAheadMatch', (e) =>
      seen.push((e as CustomEvent).detail.index),
    );
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'b', bubbles: true }),
    );
    expect(seen).toEqual([2]);
    list.focusLast();
    list.focusFirst();
    await settle(list);
    expect(list.activeKey).toBe(1);
  });
  it('announces loading and filter results through the live region', async () => {
    vi.useFakeTimers();
    const list = create();
    await settle(list);
    list.announce('Hello');
    vi.advanceTimersByTime(100);
    await settle(list);
    expect(
      list.shadowRoot!.querySelector('[data-announcer]')!.textContent,
    ).toBe('Hello');
    list.disableAnnouncements = true;
    list.announce('Muted');
    vi.advanceTimersByTime(100);
    expect(
      list.shadowRoot!.querySelector('[data-announcer]')!.textContent,
    ).toBe('Hello');
    vi.useRealTimers();
  });
  it('registers shortcuts, flags conflicts and audits itself', async () => {
    const list = create({ a11yCheck: 'report' });
    await settle(list);
    const action = vi.fn();
    const conflicts: unknown[] = [];
    list.addEventListener('shortcutConflict', (e) =>
      conflicts.push((e as CustomEvent).detail),
    );
    expect(list.registerShortcut('Ctrl+K', action)).toBe(true);
    list.registerShortcut('Ctrl+K', action);
    expect(conflicts.length).toBe(1);
    list.disableCharacterKeyShortcuts = true;
    expect(list.registerShortcut('x', action)).toBe(false);
    list
      .shadowRoot!.querySelector<HTMLElement>('[data-index="0"]')!
      .dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'k',
          ctrlKey: true,
          bubbles: true,
        }),
      );
    expect(action).toHaveBeenCalled();
    expect(list.runA11yCheck().checked).toBe(3);
    list.showKeyboardHelp();
    await settle(list);
    expect(list.shadowRoot!.querySelector('[role="dialog"]')).not.toBeNull();
  });
  it('reports reduced motion from the property', async () => {
    const list = create({ motion: 'reduce' });
    await settle(list);
    expect(list.isReducedMotion()).toBe(true);
    expect(
      list.shadowRoot!.querySelector('.scroller')!.getAttribute('data-motion'),
    ).toBe('reduce');
  });
});

describe('war-data-list i18n', () => {
  it('resolves messages with fallbacks, plurals and overrides', async () => {
    WarDataList.registerMessages('es', {
      'selection.count':
        '{count, plural, one {# seleccionado} other {# seleccionados}}',
      loading: 'Cargando',
    });
    const list = create({ locale: 'es-MX' });
    await settle(list);
    expect(list.resolveMessage('loading')).toBe('Cargando');
    expect(list.resolveMessage('selection.count', { count: 2 })).toBe(
      '2 seleccionados',
    );
    expect(list.resolveMessage('retry')).toBe('Retry');
    list.messages = { loading: 'Un momento' };
    expect(list.resolveMessage('loading')).toBe('Un momento');
    const missing = vi.fn();
    list.missingMessageHandler = missing;
    expect(list.resolveMessage('does.not.exist')).toBe('does.not.exist');
    expect(missing).toHaveBeenCalled();
    expect(
      list
        .getI18nDiagnostics()
        .missing.some((m) => m.endsWith('does.not.exist')),
    ).toBe(true);
    expect(list.getMessageKeys()).toContain('loading');
    expect(WarDataList.defaultMessages['loading']).toBe('Loading');
  });
  it('formats with the locale and exposes fmt to templates', async () => {
    const list = create({ locale: 'de', timeZone: 'UTC' });
    await settle(list);
    expect(list.fmt.number(1234.5)).toBe('1.234,5');
    expect(list.fmt.currency(3, 'EUR')).toContain('€');
    const seen: string[] = [];
    list.itemTemplate = (item, _i, context) => {
      seen.push(context?.fmt?.number(1000) ?? '');
      return String((item as { name: string }).name);
    };
    await settle(list);
    expect(seen.some((s) => s === '1.000')).toBe(true);
  });
  it('switches locale at runtime with lazy catalogs and direction', async () => {
    const list = create({
      deriveDirFromLocale: true,
      messageLoader: async (locale: string) =>
        locale === 'ar' ? { loading: 'جار التحميل' } : {},
    });
    await settle(list);
    const changes: unknown[] = [];
    list.addEventListener('localeChange', (e) =>
      changes.push((e as CustomEvent).detail.direction),
    );
    expect(await list.setLocale('ar')).toBe(true);
    expect(list.getDirection()).toBe('rtl');
    expect(list.resolveMessage('loading')).toBe('جار التحميل');
    expect(changes).toEqual(['rtl']);
    list.messageLoader = async () => {
      throw new Error('offline');
    };
    const failed = vi.fn();
    list.addEventListener('localeLoadError', failed);
    expect(await list.setLocale('fr')).toBe(false);
    expect(failed).toHaveBeenCalled();
  });
  it('pseudo-localises messages and reads scoped lang', async () => {
    document.documentElement.setAttribute('lang', 'fr');
    const list = create({ pseudoLocale: { expansion: 0.2 } });
    await settle(list);
    expect(list.getLocale()).toBe('fr');
    expect(list.resolveMessage('loading').startsWith('[')).toBe(true);
    expect(list.resolveMessage('selection.count', { count: 3 })).toContain('3');
  });
});
