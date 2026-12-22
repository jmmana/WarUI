import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/command-palette';
import { registerMessages } from '../../base/messages.js';
import './full.js';
import type {
  WarCommandItem,
  WarCommandPalette,
  WarCommandSelectDetail,
} from './war-command-palette.js';

const ITEMS: WarCommandItem[] = [
  { id: 'p1', title: 'Árbol', description: 'Project', group: 'Projects' },
  { id: 'q1', title: 'Quote 7', group: 'Quotes', href: '/quotes/7' },
  { id: 'p2', title: 'Beta', group: 'Projects', icon: '★' },
];

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

async function mount(props: Partial<WarCommandPalette> = {}) {
  document.body.innerHTML = '<war-command-palette></war-command-palette>';
  const element = document.body.querySelector('war-command-palette')!;
  Object.assign(element, { items: ITEMS, ...props });
  await element.updateComplete;
  return element;
}
const part = <T extends Element = HTMLElement>(
  element: WarCommandPalette,
  name: string,
) => element.shadowRoot!.querySelector<T & HTMLElement>(`[part~="${name}"]`);
const titles = (element: WarCommandPalette) =>
  [...element.shadowRoot!.querySelectorAll('[part="title"]')].map(
    (node) => node.textContent,
  );
const input = (element: WarCommandPalette) =>
  part<HTMLInputElement>(element, 'input')!;
const press = (
  target: EventTarget,
  key: string,
  init: KeyboardEventInit = {},
) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};
const type = (element: WarCommandPalette, value: string) => {
  input(element).value = value;
  input(element).dispatchEvent(new InputEvent('input', { bubbles: true }));
};
async function openPalette(element: WarCommandPalette) {
  element.show();
  await element.updateComplete;
  await element.updateComplete;
}
const settle = async (element: WarCommandPalette) => {
  await Promise.resolve();
  await element.updateComplete;
};

describe('war-command-palette', () => {
  it('opens with the shortcut and reports it', async () => {
    const element = await mount();
    const changes: boolean[] = [];
    element.addEventListener('war-open-change', (event) =>
      changes.push((event as CustomEvent<{ open: boolean }>).detail.open),
    );
    const event = press(document.body, 'k', { ctrlKey: true });
    await element.updateComplete;
    expect(event.defaultPrevented).toBe(true);
    expect(element.open).toBe(true);
    expect(part<HTMLDialogElement>(element, 'dialog')!.open).toBe(true);
    expect(changes).toEqual([true]);
  });

  it('leaves a handled or composed shortcut, and can turn it off', async () => {
    const element = await mount();
    const handled = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      cancelable: true,
    });
    handled.preventDefault();
    document.dispatchEvent(handled);
    press(document.body, 'k', { ctrlKey: true, isComposing: true });
    element.shortcut = '';
    await element.updateComplete;
    press(document.body, 'k', { ctrlKey: true });
    expect(element.open).toBe(false);
  });

  it('opens from the trigger slot and from the open property', async () => {
    document.body.innerHTML =
      '<war-command-palette><button slot="trigger">Search</button></war-command-palette>';
    const element = document.body.querySelector('war-command-palette')!;
    await element.updateComplete;
    // happy-dom does not route slotted clicks through the slot.
    element.shadowRoot!.querySelector<HTMLElement>('slot')!.click();
    expect(element.open).toBe(true);
    element.hide();
    element.open = true;
    await element.updateComplete;
    expect(part<HTMLDialogElement>(element, 'dialog')!.open).toBe(true);
  });

  it('groups results and filters them without accents', async () => {
    const element = await mount();
    await openPalette(element);
    expect(titles(element)).toEqual(['Árbol', 'Beta', 'Quote 7']);
    expect(part(element, 'group-label')!.textContent.trim()).toBe('Projects');
    type(element, 'arbol');
    await settle(element);
    expect(titles(element)).toEqual(['Árbol']);
    type(element, 'zzz');
    await settle(element);
    expect(part(element, 'status')!.textContent.trim()).toBe('No results');
    expect(input(element).getAttribute('aria-expanded')).toBe('false');
    expect(input(element).hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('moves the active result with the keyboard', async () => {
    const element = await mount();
    await openPalette(element);
    const active = () => input(element).getAttribute('aria-activedescendant');
    expect(active()).toBe('option-0');
    press(input(element), 'ArrowUp');
    await settle(element);
    expect(active()).toBe('option-2');
    press(input(element), 'ArrowDown');
    await settle(element);
    expect(active()).toBe('option-0');
    press(input(element), 'End');
    await settle(element);
    expect(active()).toBe('option-2');
    press(input(element), 'Home');
    await settle(element);
    expect(active()).toBe('option-0');
    expect(part(element, 'active')!.getAttribute('aria-selected')).toBe('true');
  });

  it('selects with Enter, closes and follows a safe link', async () => {
    const element = await mount();
    const follow = vi.spyOn(window, 'open').mockReturnValue(null);
    const picked: string[] = [];
    element.addEventListener('war-select', (event) =>
      picked.push(
        (event as CustomEvent<WarCommandSelectDetail>).detail.item.id!,
      ),
    );
    await openPalette(element);
    press(input(element), 'End');
    press(input(element), 'Enter');
    await settle(element);
    expect(picked).toEqual(['q1']);
    expect(element.open).toBe(false);
    expect(follow).toHaveBeenCalledWith('/quotes/7', '_self');
  });

  it('stays open when the selection is canceled and ignores unsafe links', async () => {
    const element = await mount({
      items: [{ title: 'Bad', href: 'java\tscript:alert(1)' }],
    });
    const follow = vi.spyOn(window, 'open').mockReturnValue(null);
    const cancel = (event: Event) => event.preventDefault();
    element.addEventListener('war-select', cancel);
    await openPalette(element);
    part(element, 'option')!.click();
    expect(element.open).toBe(true);
    element.removeEventListener('war-select', cancel);
    part(element, 'option')!.click();
    await settle(element);
    expect(element.open).toBe(false);
    expect(follow).not.toHaveBeenCalled();
  });

  it('closes on Escape and forgets the query', async () => {
    const element = await mount();
    await openPalette(element);
    type(element, 'beta');
    press(input(element), 'Escape');
    await settle(element);
    expect(element.open).toBe(false);
    expect(input(element).value).toBe('');
    await openPalette(element);
    expect(titles(element)).toHaveLength(3);
  });

  it('does not reopen a dialog that is closing', async () => {
    const element = await mount();
    await openPalette(element);
    const dialog = part<HTMLDialogElement>(element, 'dialog')!;
    // A browser fires `close` in a later task; an update may run in between.
    dialog.removeAttribute('open');
    element.requestUpdate();
    await element.updateComplete;
    expect(dialog.open).toBe(false);
  });

  it('names an icon slot after the item', async () => {
    const element = await mount();
    await openPalette(element);
    expect(
      element.shadowRoot!.querySelector('slot[name="icon-p2"]')!.textContent,
    ).toBe('★');
  });

  it('never lets an older answer replace a newer one, and aborts it', async () => {
    const calls: {
      resolve(items: WarCommandItem[]): void;
      signal: AbortSignal;
    }[] = [];
    const element = await mount({
      provider: (_query, { signal }) =>
        new Promise((resolve) => calls.push({ resolve, signal })),
    });
    await openPalette(element);
    expect(part(element, 'status')!.textContent.trim()).toBe('Loading…');
    type(element, 'new');
    await vi.waitFor(() => expect(calls).toHaveLength(2));
    expect(calls[0]!.signal.aborted).toBe(true);
    calls[1]!.resolve([{ title: 'Newer' }]);
    calls[0]!.resolve([{ title: 'Older' }]);
    await vi.waitFor(() => expect(titles(element)).toEqual(['Newer']));
    element.hide();
    await settle(element);
    expect(titles(element)).toEqual([]);
  });

  it('shows the error of the provider and retries', async () => {
    let attempts = 0;
    const element = await mount({
      provider: () =>
        attempts++
          ? Promise.resolve([{ title: 'Back' }])
          : Promise.reject(new Error('offline')),
    });
    await openPalette(element);
    await vi.waitFor(() => expect(part(element, 'error')).not.toBeNull());
    part(element, 'retry')!.click();
    await vi.waitFor(() => expect(titles(element)).toEqual(['Back']));
    expect(part(element, 'error')).toBeNull();
  });

  it('writes Spanish', async () => {
    registerMessages('commandPalette', 'es', es);
    const element = await mount({ items: [] });
    element.setAttribute('lang', 'es');
    await openPalette(element);
    await vi.waitFor(() =>
      expect(part(element, 'status')!.textContent.trim()).toBe(
        'Sin resultados',
      ),
    );
    expect(input(element).placeholder).toBe('Buscar…');
  });
});
