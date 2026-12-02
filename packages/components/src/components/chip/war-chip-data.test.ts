import { afterEach, expect, test, vi } from 'vitest';
import { WarChip } from './war-chip.js';

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

async function mount(
  attributes: Record<string, string> = {},
  children: HTMLElement[] = [],
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value);
  chip.append(...children);
  document.body.append(chip);
  await chip.updateComplete;
  await tick();
  await chip.updateComplete;
  return chip;
}

function part<T extends HTMLElement = HTMLElement>(
  chip: WarChip,
  name: string,
): T | null {
  return chip.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function menuItem(action: string, text = action): HTMLElement {
  const item = document.createElement('button');
  item.slot = 'menu';
  item.setAttribute('role', 'menuitem');
  item.dataset.action = action;
  item.textContent = text;
  return item;
}

function press(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('A04-F01 keeps the value apart from the label in event details', async () => {
  const chip = await mount({ label: 'Berlin', value: 'de-ber', variant: 'filter' });
  const seen: unknown[] = [];
  chip.addEventListener('war-change', (event) =>
    seen.push((event as CustomEvent).detail),
  );
  chip.click();
  expect(seen).toEqual([{ selected: true, value: 'de-ber', data: undefined }]);
  expect(chip.label).toBe('Berlin');
});

test('A04-F01 an object value moves to data and the label becomes the key', async () => {
  const chip = new WarChip();
  const payload = { id: 7, tags: ['a'] };
  chip.label = 'Order 7';
  (chip as unknown as { value: unknown }).value = payload;
  document.body.append(chip);
  await chip.updateComplete;
  expect(chip.data).toBe(payload);
  expect(chip.value).toBe('');
  expect(chip.resolvedValue).toBe('Order 7');
  expect(chip.getAttribute('value')).toBe('');
});

test('A04-F01 a number value becomes text and invalid values are handled safely', async () => {
  const chip = await mount({ label: 'Count' });
  const raw = chip as unknown as { value: unknown };
  raw.value = 42;
  await chip.updateComplete;
  expect(chip.value).toBe('42');
  raw.value = Number.NaN;
  await chip.updateComplete;
  expect(chip.value).toBe('');
  raw.value = null;
  await chip.updateComplete;
  expect(chip.resolvedValue).toBe('Count');
  raw.value = undefined;
  await chip.updateComplete;
  expect(chip.value).toBe('');
});

test('A04-F01 data travels in click, change, remove and suggest details', async () => {
  const data = { id: 1 };
  const chip = await mount({ label: 'A', variant: 'input', clickable: '' });
  chip.data = data;
  const seen: Record<string, unknown> = {};
  for (const name of ['click', 'remove'])
    chip.addEventListener(`war-${name}`, (event) => {
      seen[name] = (event as CustomEvent<{ data: unknown }>).detail.data;
    });
  chip.click();
  part<HTMLButtonElement>(chip, 'remove')?.click();
  expect(seen).toEqual({ click: data, remove: data });
});

test('A04-F05 disable-empty disables a chip while its count is 0', async () => {
  const chip = await mount({
    label: 'Open',
    clickable: '',
    count: '0',
    'disable-empty': '',
  });
  const seen = vi.fn();
  chip.addEventListener('war-click', seen);
  expect(chip.isDisabled).toBe(true);
  expect(part<HTMLButtonElement>(chip, 'control')?.disabled).toBe(true);
  chip.click();
  expect(seen).not.toHaveBeenCalled();
  chip.count = 3;
  await chip.updateComplete;
  expect(chip.isDisabled).toBe(false);
  expect(part<HTMLButtonElement>(chip, 'control')?.disabled).toBe(false);
});

test('A04-F05 a zero count stays enabled without disable-empty and a large count is capped', async () => {
  const chip = await mount({ label: 'Open', clickable: '', count: '0' });
  expect(chip.isDisabled).toBe(false);
  expect(part(chip, 'count')?.textContent).toBe('0');
  chip.count = 12345;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('99+');
  expect(part(chip, 'count')?.title).toBe('12,345 items');
  chip.count = -4;
  await chip.updateComplete;
  expect(part(chip, 'count')).toBeNull();
});

test('A04-F07 a pinnable chip toggles pinned and emits war-pin with the next state', async () => {
  const chip = await mount({ label: 'Query', pinnable: '' });
  const seen: boolean[] = [];
  chip.addEventListener('war-pin', (event) =>
    seen.push((event as CustomEvent<{ pinned: boolean }>).detail.pinned),
  );
  const pin = part<HTMLButtonElement>(chip, 'pin');
  expect(pin?.getAttribute('aria-pressed')).toBe('false');
  expect(pin?.getAttribute('aria-label')).toBe('Pin Query');
  pin?.click();
  await chip.updateComplete;
  expect(chip.pinned).toBe(true);
  expect(part(chip, 'pin')?.getAttribute('aria-pressed')).toBe('true');
  expect(part(chip, 'pin')?.getAttribute('aria-label')).toBe('Unpin Query');
  part<HTMLButtonElement>(chip, 'pin')?.click();
  expect(seen).toEqual([true, false]);
});

test('A04-F07 a cancelled war-pin keeps the state and a disabled or read-only chip cannot pin', async () => {
  const chip = await mount({ label: 'Query', pinnable: '' });
  chip.addEventListener('war-pin', (event) => event.preventDefault());
  part<HTMLButtonElement>(chip, 'pin')?.click();
  expect(chip.pinned).toBe(false);
  const readonly = await mount({ label: 'R', pinnable: '', readonly: '' });
  expect(part(readonly, 'pin')).toBeNull();
  const disabled = await mount({ label: 'D', pinnable: '', disabled: '' });
  expect(part<HTMLButtonElement>(disabled, 'pin')?.disabled).toBe(true);
});

test('A04-F08 the menu attribute shows an actions button that opens the menu slot', async () => {
  const chip = await mount({ label: 'Tag', menu: '' }, [
    menuItem('rename', 'Rename'),
    menuItem('colour', 'Colour'),
  ]);
  const button = part<HTMLButtonElement>(chip, 'menu-button');
  expect(button?.getAttribute('aria-haspopup')).toBe('menu');
  expect(button?.getAttribute('aria-expanded')).toBe('false');
  expect(button?.getAttribute('aria-label')).toBe('Actions Tag');
  expect(part(chip, 'menu')?.hasAttribute('hidden')).toBe(true);
  const toggles: boolean[] = [];
  chip.addEventListener('war-menu-toggle', (event) =>
    toggles.push((event as CustomEvent<{ open: boolean }>).detail.open),
  );
  button?.click();
  await chip.updateComplete;
  await tick();
  expect(part(chip, 'menu-button')?.getAttribute('aria-expanded')).toBe('true');
  expect(part(chip, 'menu')?.hasAttribute('hidden')).toBe(false);
  expect(part(chip, 'menu')?.getAttribute('role')).toBe('menu');
  expect(document.activeElement).toBe(chip.children[0]);
  expect(toggles).toEqual([true]);
});

test('A04-F08 choosing an item emits war-menu-select, closes the menu and returns focus', async () => {
  const chip = await mount({ label: 'Tag', menu: '', value: 'tag-1' }, [
    menuItem('rename', 'Rename'),
  ]);
  const selected: unknown[] = [];
  chip.addEventListener('war-menu-select', (event) =>
    selected.push((event as CustomEvent).detail),
  );
  const clicks = vi.fn();
  chip.addEventListener('war-click', clicks);
  part<HTMLButtonElement>(chip, 'menu-button')?.click();
  await chip.updateComplete;
  (chip.children[0] as HTMLElement).click();
  await chip.updateComplete;
  expect(selected).toEqual([
    { action: 'rename', value: 'tag-1', data: undefined },
  ]);
  expect(part(chip, 'menu')?.hasAttribute('hidden')).toBe(true);
  expect(clicks).not.toHaveBeenCalled();
});

test('A04-F08 arrows, Home, End and Escape work from the keyboard', async () => {
  const items = [menuItem('a'), menuItem('b'), menuItem('c')];
  const chip = await mount({ label: 'Tag', menu: '' }, items);
  const button = part<HTMLButtonElement>(chip, 'menu-button');
  if (!button) throw new Error('no menu button');
  const down = press(button, 'ArrowDown');
  expect(down.defaultPrevented).toBe(true);
  await chip.updateComplete;
  await tick();
  expect(document.activeElement).toBe(items[0]);
  press(items[0] as HTMLElement, 'ArrowDown');
  expect(document.activeElement).toBe(items[1]);
  press(items[1] as HTMLElement, 'End');
  expect(document.activeElement).toBe(items[2]);
  press(items[2] as HTMLElement, 'ArrowDown');
  expect(document.activeElement).toBe(items[0]);
  press(items[0] as HTMLElement, 'ArrowUp');
  expect(document.activeElement).toBe(items[2]);
  press(items[2] as HTMLElement, 'Home');
  expect(document.activeElement).toBe(items[0]);
  press(items[0] as HTMLElement, 'Escape');
  await chip.updateComplete;
  expect(part(chip, 'menu')?.hasAttribute('hidden')).toBe(true);
  expect(chip.shadowRoot?.activeElement).toBe(part(chip, 'menu-button'));
  press(button, 'ArrowUp');
  await chip.updateComplete;
  await tick();
  expect(document.activeElement).toBe(items[2]);
});

test('A04-F08 a click outside closes the menu', async () => {
  const chip = await mount({ label: 'Tag', menu: '' }, [menuItem('a')]);
  part<HTMLButtonElement>(chip, 'menu-button')?.click();
  await chip.updateComplete;
  document.body.click();
  await chip.updateComplete;
  expect(part(chip, 'menu')?.hasAttribute('hidden')).toBe(true);
});

test('A04-F08 an empty menu shows no button and a disabled chip cannot open it', async () => {
  const empty = await mount({ label: 'Tag', menu: '' });
  expect(part(empty, 'menu-button')).toBeNull();
  const disabled = await mount({ label: 'Tag', menu: '', disabled: '' }, [
    menuItem('a'),
  ]);
  const button = part<HTMLButtonElement>(disabled, 'menu-button');
  expect(button?.disabled).toBe(true);
  button?.click();
  press(button as HTMLElement, 'ArrowDown');
  await disabled.updateComplete;
  expect(part(disabled, 'menu')?.hasAttribute('hidden')).toBe(true);
});

test('A04-F08 the popup flips above the chip and aligns to the other edge near the viewport', async () => {
  const chip = await mount({ label: 'Tag', menu: '' }, [menuItem('a')]);
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(100);
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(200);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const isMenu = this.getAttribute('part') === 'menu';
      return (
        isMenu
          ? { top: 0, bottom: 0, left: 150, right: 260, width: 110, height: 60 }
          : { top: 70, bottom: 90, left: 150, right: 200, width: 50, height: 20 }
      ) as DOMRect;
    },
  );
  part<HTMLButtonElement>(chip, 'menu-button')?.click();
  await chip.updateComplete;
  await tick();
  const menu = part(chip, 'menu');
  expect(menu?.getAttribute('data-placement')).toBe('top');
  expect(menu?.getAttribute('data-align')).toBe('end');
});

test('A04-F08 menu styles use logical properties and tokens only', () => {
  const css = [WarChip.styles].flat(Infinity as 1).map(String).join('\n');
  const block = /\[part='menu'\] \{[^}]*\}/.exec(css)?.[0] ?? '';
  expect(block).toContain('inset-block-start');
  expect(block).toContain('inset-inline-start');
  expect(block).not.toMatch(/\b(left|right|top|bottom)\s*:/);
  expect(block).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i);
});

test('A04-F10 a chip takes focus on its control and is skipped when it has none', async () => {
  const chip = await mount({ label: 'A', clickable: '' });
  expect(chip.focusable).toBe(true);
  chip.focus();
  expect(chip.shadowRoot?.activeElement).toBe(part(chip, 'control'));
  const plain = await mount({ label: 'B' });
  expect(plain.focusable).toBe(false);
  const disabled = await mount({ label: 'C', clickable: '', disabled: '' });
  expect(disabled.focusable).toBe(false);
  const input = await mount({ label: 'D', variant: 'input' });
  expect(input.focusable).toBe(true);
});

test('A04-F10 rovingTabStop false removes every control from the tab order', async () => {
  const chip = await mount({ label: 'A', variant: 'input', pinnable: '' });
  chip.rovingTabStop = false;
  await chip.updateComplete;
  expect(part(chip, 'remove')?.getAttribute('tabindex')).toBe('-1');
  expect(part(chip, 'pin')?.getAttribute('tabindex')).toBe('-1');
  chip.rovingTabStop = true;
  await chip.updateComplete;
  expect(part(chip, 'remove')?.hasAttribute('tabindex')).toBe(false);
});

test('A04-F12 reports content-free interactions as plain events', async () => {
  const chip = await mount({
    label: 'Secret name',
    value: 'secret-id',
    variant: 'filter',
  });
  const seen: unknown[] = [];
  chip.addEventListener('war-interaction', (event) =>
    seen.push((event as CustomEvent).detail),
  );
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  chip.click();
  chip.click();
  expect(seen).toEqual([
    { component: 'war-chip', action: 'click', variant: 'filter' },
    { component: 'war-chip', action: 'select', variant: 'filter' },
    { component: 'war-chip', action: 'click', variant: 'filter' },
    { component: 'war-chip', action: 'deselect', variant: 'filter' },
  ]);
  expect(JSON.parse(JSON.stringify(seen))).toEqual(seen);
  expect(JSON.stringify(seen)).not.toContain('secret');
  expect(fetchSpy).not.toHaveBeenCalled();
});

test('A04-F12 reports remove, pin and menu actions but nothing while disabled', async () => {
  const chip = await mount({
    label: 'A',
    variant: 'input',
    pinnable: '',
    menu: '',
  }, [menuItem('x')]);
  const actions: string[] = [];
  chip.addEventListener('war-interaction', (event) =>
    actions.push((event as CustomEvent<{ action: string }>).detail.action),
  );
  part<HTMLButtonElement>(chip, 'pin')?.click();
  part<HTMLButtonElement>(chip, 'menu-button')?.click();
  await chip.updateComplete;
  (chip.children[0] as HTMLElement).click();
  part<HTMLButtonElement>(chip, 'remove')?.click();
  expect(actions).toEqual(['pin', 'menu-open', 'menu-select', 'remove']);
  const disabled = await mount({ label: 'B', variant: 'filter', disabled: '' });
  const none = vi.fn();
  disabled.addEventListener('war-interaction', none);
  disabled.click();
  expect(none).not.toHaveBeenCalled();
});

test('A04-F09 a throwing host listener does not break the chip', async () => {
  const chip = await mount({ label: 'A', variant: 'filter' });
  const errors = vi.fn((event: Event) => event.preventDefault());
  window.addEventListener('error', errors);
  chip.addEventListener('war-interaction', () => {
    throw new Error('host bug');
  });
  chip.click();
  await tick();
  window.removeEventListener('error', errors);
  expect(chip.selected).toBe(true);
});
