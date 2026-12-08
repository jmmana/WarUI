import { themes } from '@warlockcode/warui-themes';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatFabMessage, setFabMessages } from './fab-messages.js';
import { fabTesting } from './fab-testing.js';
import {
  createFabTheme,
  exportFabTokens,
  fabPaletteColor,
} from './fab-theme.js';
import { WarFab } from './war-fab.js';

const ACTIONS = [
  { id: 'mail', label: 'Mail' },
  { id: 'chat', label: 'Chat', disabled: true, reason: 'Offline' },
];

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

const part = <T extends Element = HTMLElement>(fab: WarFab, selector: string) =>
  fab.shadowRoot!.querySelector<T>(selector)!;
const base = (fab: WarFab) => part(fab, '[part=base]');
const log = (fab: WarFab, ...names: string[]) => {
  const seen: string[] = [];
  for (const name of names) fab.addEventListener(name, () => seen.push(name));
  return seen;
};
const settle = async (fab: WarFab) => {
  await Promise.resolve();
  await Promise.resolve();
  await fab.updateComplete;
};

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  localStorage.clear();
});

describe('WarFab actions', () => {
  it('runs actionHandler once while pending and reports success', async () => {
    let done!: () => void;
    const actionHandler = vi.fn(() => new Promise<void>((r) => (done = r)));
    const fab = await add({}, { actionHandler });
    const seen = log(fab, 'war-action-success');
    base(fab).click();
    await fab.updateComplete;
    expect(base(fab).getAttribute('aria-busy')).toBe('true');
    base(fab).click();
    expect(actionHandler).toHaveBeenCalledTimes(1);
    done();
    await settle(fab);
    expect(seen).toEqual(['war-action-success']);
    expect(base(fab).getAttribute('aria-busy')).toBe('false');
  });

  it('shows the error state, times out and retries', async () => {
    vi.useFakeTimers();
    const actionHandler = vi.fn(() => new Promise<void>(() => {}));
    const fab = await add({ 'action-timeout': '100' }, { actionHandler });
    const seen = log(fab, 'war-action-error');
    base(fab).click();
    await vi.advanceTimersByTimeAsync(101);
    expect(seen).toHaveLength(1);
    expect(fab.getState().error).toBe(true);
    fab.retry();
    expect(actionHandler).toHaveBeenCalledTimes(2);
    fab.remove();
    await vi.advanceTimersByTimeAsync(200);
    expect(seen).toHaveLength(1);
  });

  it('confirms, undoes and commits', async () => {
    vi.useFakeTimers();
    const fab = await add({ confirm: 'Sure?', undo: '1000' });
    const seen = log(
      fab,
      'war-confirmed',
      'war-cancel',
      'war-undo',
      'war-commit',
    );
    base(fab).click();
    await fab.updateComplete;
    part(fab, '[data-no]').click();
    base(fab).click();
    await fab.updateComplete;
    part(fab, '[data-yes]').click();
    expect(fab.undoLast()).toBe(true);
    base(fab).click();
    await fab.updateComplete;
    part(fab, '[data-yes]').click();
    await vi.advanceTimersByTimeAsync(1001);
    expect(seen).toEqual([
      'war-cancel',
      'war-confirmed',
      'war-undo',
      'war-confirmed',
      'war-commit',
    ]);
    expect(fab.undoLast()).toBe(false);
  });

  it('opens a linked dialog and restores focus when it closes', async () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'd';
    document.body.append(dialog);
    const fab = await add({ opens: 'd' });
    base(fab).click();
    expect(dialog.open).toBe(true);
    dialog.dispatchEvent(new Event('close'));
    expect(fab.shadowRoot!.activeElement).toBe(base(fab));
    fab.opens = 'missing';
    const seen = log(fab, 'war-target-missing');
    base(fab).click();
    expect(seen).toHaveLength(1);
  });

  it('answers its shortcut except while typing', async () => {
    const fab = await add({ shortcut: 'Alt+Shift+N' });
    const seen = log(fab, 'war-click');
    const input = document.createElement('input');
    document.body.append(input);
    const press = (target: EventTarget) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'n',
          altKey: true,
          shiftKey: true,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    press(input);
    press(document);
    expect(seen).toHaveLength(1);
    expect(base(fab).getAttribute('aria-keyshortcuts')).toBe('Alt+Shift+N');
    fab.remove();
    press(document);
    expect(seen).toHaveLength(1);
  });

  it('opens the dial on a held press while a click stays primary', async () => {
    vi.useFakeTimers();
    const fab = await add({ 'long-press': '' }, { actions: ACTIONS });
    base(fab).click();
    expect(fab.open).toBe(false);
    base(fab).dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await vi.advanceTimersByTimeAsync(600);
    expect(fab.open).toBe(true);
    fab.close();
    await fab.updateComplete;
    base(fab).focus();
    base(fab).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'F10',
        shiftKey: true,
        bubbles: true,
        composed: true,
      }),
    );
    expect(fab.open).toBe(true);
  });

  it('switches context and ignores unknown names', async () => {
    const fab = await add(
      {},
      { contexts: { mail: { label: 'Write', actions: ACTIONS } } },
    );
    fab.context = 'mail';
    await fab.updateComplete;
    expect(base(fab).getAttribute('aria-label')).toBe('Write');
    expect(fab.getState().actions).toEqual(['mail', 'chat']);
    fab.context = 'toString';
    await fab.updateComplete;
    expect(base(fab).getAttribute('aria-label')).toBe('Compose');
  });

  it('blocks, hides or allows by permission and fails closed', async () => {
    const fab = await add({ permission: 'x' });
    expect(fab.getState().permission).toBe('denied');
    expect(base(fab).getAttribute('aria-disabled')).toBe('true');
    fab.checkPermission = () => ({ allowed: false, hidden: true });
    await settle(fab);
    expect(fab.hasAttribute('data-permission-hidden')).toBe(true);
    fab.checkPermission = () => Promise.resolve(true);
    await settle(fab);
    await settle(fab);
    expect(fab.getState().permission).toBe('allowed');
  });

  it('persists the open dial and drives it with the test helpers', async () => {
    const first = await add({ 'persist-key': 'k' }, { actions: ACTIONS });
    const user = fabTesting(first);
    await user.open();
    expect(localStorage.getItem('war-fab:k:open')).toBe('1');
    first.remove();
    const second = await add({ 'persist-key': 'k' }, { actions: ACTIONS });
    expect(second.open).toBe(true);
    const next = fabTesting(second);
    const seen = log(second, 'war-interaction');
    expect(await next.choose('chat')).toBe(false);
    expect(await next.choose('mail')).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
    expect(next.actionIds()).toEqual(['mail', 'chat']);
  });
});

describe('WarFab accessibility', () => {
  it('names itself from aria attributes and describes its content', async () => {
    const heading = document.createElement('h2');
    heading.id = 'h';
    heading.textContent = 'Inbox';
    document.body.append(heading);
    const fab = await add(
      { 'aria-labelledby': 'h', 'text-alternative': 'visible', menu: '' },
      { actions: ACTIONS },
    );
    expect(base(fab).getAttribute('aria-label')).toBe('Inbox');
    expect(fab.describe()).toBe('Inbox. 2 actions: Mail, Chat (Offline)');
    expect(part(fab, '[part=text-alternative]').textContent).toContain('Mail');
    expect(part(fab, '[data-action]').getAttribute('aria-setsize')).toBe('2');
    expect(fab.keymap.map((k) => k.keys)).toContain('Letters');
    expect(fab.keyboardAlternatives.length).toBeGreaterThan(0);
  });

  it('announces politely and can be muted', async () => {
    vi.useFakeTimers();
    const fab = await add({ 'announce-level': 'off' });
    fab.announce('hidden');
    expect(document.querySelector('[data-war-live-region]')).toBeNull();
    fab.announceLevel = 'polite';
    fab.announce('one');
    fab.announce('two');
    await vi.advanceTimersByTimeAsync(300);
    expect(document.querySelector('[data-war-live-region]')!.textContent).toBe(
      'two',
    );
  });

  it('describes changes and reflects state', async () => {
    const fab = await add({}, { actions: ACTIONS });
    expect(fab.changeSummary).toBe('No change');
    fab.badge = '4';
    await fab.updateComplete;
    expect(fab.describeChanges()).toBe('Badge is now 4');
    fab.loading = true;
    await fab.updateComplete;
    expect(fab.dataset['state']).toContain('loading');
  });
});

describe('WarFab theming and messages', () => {
  it('applies themes, regions, density and palettes', async () => {
    const region = document.createElement('div');
    region.setAttribute('data-war-theme', 'dark');
    region.setAttribute('data-war-density', 'compact');
    document.body.append(region);
    const fab = await add(
      { theme: 'auto', palette: 'okabe-ito', 'font-scale': '9' },
      { actions: ACTIONS },
    );
    region.append(fab);
    fab.theme = 'high-contrast';
    await fab.updateComplete;
    expect(fab.dataset['fabTheme']).toBe('high-contrast');
    fab.theme = 'auto';
    await fab.updateComplete;
    expect(fab.dataset['fabTheme']).toBe('dark');
    expect(fab.style.getPropertyValue('--war-fab-font-scale')).toBe('2');
    expect(part(fab, '[data-action]').style.background).not.toBe('');
    expect(fabPaletteColor('nope', 0)).toBeUndefined();
  });

  it('builds brand themes and exports tokens', () => {
    const theme = createFabTheme({
      color: themes.light.primary,
      radius: '12px',
    });
    expect(theme.tokens['--war-fab-radius']).toBe('12px');
    expect(theme.css('.a')).toContain('--war-fab-background');
    expect(() => theme.css('a{}')).toThrow(TypeError);
    expect(exportFabTokens('dark', '.x')).toContain('--war-fab-action-size');
  });

  it('formats plurals and accepts overrides', () => {
    expect(formatFabMessage('actionCount', 'en', { count: 1 })).toBe(
      '1 action',
    );
    expect(formatFabMessage('actionCount', 'es', { count: 2 })).toBe(
      '2 acciones',
    );
    setFabMessages('fr-FR', { undo: 'Annuler' });
    expect(formatFabMessage('undo', 'fr')).toBe('Annuler');
    expect(formatFabMessage('done', 'en')).toBe('{label} completed');
  });
});
