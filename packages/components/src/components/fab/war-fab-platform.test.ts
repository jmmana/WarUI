import { afterEach, describe, expect, it, vi } from 'vitest';
import { setFabMessages } from './fab-messages.js';
import {
  fabPseudoLocalize,
  normalizeFabDigits,
  renderStaticWarFab,
} from './fab-platform.js';
import { registerWarFab } from './fab-register.js';
import { WarFab } from './war-fab.js';

async function add(
  attributes: Record<string, string> = {},
  props: Partial<WarFab> = {},
): Promise<WarFab> {
  const fab = new WarFab();
  fab.setAttribute('label', 'Compose');
  for (const [name, value] of Object.entries(attributes))
    fab.setAttribute(name, value);
  Object.assign(fab, props);
  document.body.append(fab);
  await fab.updateComplete;
  return fab;
}
const part = (fab: WarFab, selector: string) =>
  fab.shadowRoot!.querySelector<HTMLElement>(selector)!;
const labels = (fab: WarFab) =>
  [...fab.shadowRoot!.querySelectorAll('[data-action]')].map((button) =>
    button.getAttribute('aria-label'),
  );

afterEach(() => document.body.replaceChildren());

describe('WarFab localisation', () => {
  it('formats the badge by language, digits, currency and unit', async () => {
    const fab = await add({ lang: 'de', badge: '25', currency: 'EUR' });
    expect(part(fab, '[part=badge]').textContent).toContain('25,00');
    fab.currency = undefined;
    fab.numberingSystem = 'arab';
    await fab.updateComplete;
    expect(part(fab, '[part=badge]').textContent!.trim()).toBe('٢٥');
    expect(normalizeFabDigits('٤٢ ९')).toBe('42 9');
  });

  it('describes the timestamp and ignores invalid ones', async () => {
    const fab = await add({
      lang: 'en',
      timestamp: '2026-03-08T15:30:00Z',
      'time-zone': 'UTC',
    });
    expect(fab.formattedTimestamp).toContain('2026');
    fab.timestamp = 'nonsense';
    await fab.updateComplete;
    expect(fab.formattedTimestamp).toBe('');
    expect(fab.diagnostics().warnings).toContain('invalid timestamp');
  });

  it('sorts by locale, pseudo-localises and reports language changes', async () => {
    const fab = await add(
      { lang: 'sv', 'sort-actions': '' },
      { actions: [{ label: 'Öl' }, { label: 'Zebra' }, { label: 'Apple' }] },
    );
    expect(labels(fab)).toEqual(['Apple', 'Zebra', 'Öl']);
    const heard = vi.fn();
    fab.addEventListener('war-locale-change', heard);
    fab.lang = 'de';
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fab.updateComplete;
    expect(heard).toHaveBeenCalled();
    expect(labels(fab)).toEqual(['Apple', 'Öl', 'Zebra']);
    fab.pseudoLocale = true;
    await fab.updateComplete;
    expect(part(fab, '[part=label]').textContent).toContain('[');
    expect(fab.getAttribute('dir')).toBe('rtl');
    expect(fabPseudoLocalize('')).toBe('');
    expect(() => setFabMessages('xx', { opened: {} as never })).toThrow();
  });
});

describe('WarFab integration and reliability', () => {
  it('renders safe server markup and scoped tags', () => {
    const html = renderStaticWarFab({
      label: '<b>"x"',
      href: 'javascript:alert(1)',
    });
    expect(html).not.toContain('<b>');
    expect(html).not.toContain('javascript');
    expect(registerWarFab('t1')).toBe('t1-fab');
    expect(registerWarFab('t1')).toBe('t1-fab');
    expect(() => registerWarFab('Bad Prefix')).toThrow(TypeError);
  });

  it('adapts data, skips broken rows and overflows into a group', async () => {
    const fab = await add(
      { 'max-actions': '3' },
      {
        adapter: (row) => ({ label: (row as { t: string }).t }),
        actions: [
          { t: 'a' },
          null,
          { t: 'b' },
          { t: 'c' },
          { t: 'd' },
        ] as never,
      },
    );
    expect(fab.getState().actions).toEqual(['a', 'b', 'war-more']);
    expect(fab.eventLog.some((event) => event.type === 'war-error')).toBe(true);
  });

  it('loads actions once and retries a failure', async () => {
    const loadActions = vi
      .fn()
      .mockRejectedValueOnce(new Error('x'))
      .mockResolvedValue([{ id: 'a', label: 'A' }]);
    const fab = await add({ 'test-id': 't' }, { loadActions });
    part(fab, '[part=base]').click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fab.updateComplete;
    fab.retry();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fab.updateComplete;
    expect(loadActions).toHaveBeenCalledTimes(2);
    expect(fab.isOpen).toBe(true);
    expect(part(fab, '[data-testid=t-a]')).toBeTruthy();
  });

  it('builds the dial lazily, pauses and uses an injected clock', async () => {
    const queue: (() => void)[] = [];
    const fab = await add(
      { 'lazy-parts': '', undo: '1000' },
      {
        clock: {
          setTimeout: (run) => queue.push(run),
          clearTimeout: () => (queue.length = 0),
        },
      },
    );
    const commit = vi.fn();
    fab.addEventListener('war-commit', commit);
    part(fab, '[part=base]').click();
    queue.shift()!();
    expect(commit).toHaveBeenCalled();
    fab.actions = [{ label: 'A' }];
    await fab.updateComplete;
    expect(part(fab, '.list')).toBeNull();
    fab.show();
    await fab.updateComplete;
    expect(part(fab, '.list')).toBeTruthy();
    fab.pause();
    fab.badge = '9';
    await fab.updateComplete;
    expect(part(fab, '[part=badge]')).toBeNull();
    fab.resume();
    await fab.updateComplete;
    expect(part(fab, '[part=badge]')).toBeTruthy();
  });
});
