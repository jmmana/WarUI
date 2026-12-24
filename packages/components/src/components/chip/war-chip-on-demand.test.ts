import { afterEach, expect, test, vi } from 'vitest';
import { WarChip } from './war-chip.js';

const original = WarChip.features;
type Feature = keyof typeof original;

const real = (name: Feature): Promise<object> => original[name].load();

const tick = (): Promise<void> => new Promise((done) => setTimeout(done));

/** Replaces one feature with a copy that has not loaded yet. */
function fresh(name: Feature, load: () => Promise<object>): void {
  WarChip.features = {
    ...WarChip.features,
    [name]: { ...original[name], load },
  };
}

/** A load that waits until `open` is called. */
function late(name: Feature) {
  let open!: () => void;
  const gate = new Promise<void>((done) => (open = done));
  const load = vi.fn(() => gate.then(() => real(name)));
  fresh(name, load);
  const arrive = async (): Promise<void> => {
    open();
    await vi.dynamicImportSettled();
    await tick();
  };
  return { load, arrive };
}

/** A load that fails the first time and works after that. */
function failing(name: Feature) {
  const load = vi
    .fn<() => Promise<object>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementation(() => real(name));
  fresh(name, load);
  return load;
}

async function add(
  attributes: Record<string, string> = {},
  inner = '',
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value);
  chip.innerHTML = inner;
  document.body.append(chip);
  await tick();
  return chip;
}

const part = (chip: WarChip, name: string): HTMLElement =>
  chip.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;

const press = (target: Element, key: string): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
};

function listen(chip: WarChip, type: string): ReturnType<typeof vi.fn> {
  const listener = vi.fn();
  chip.addEventListener(type, listener);
  return listener;
}

const isMenuOpen = (chip: WarChip): boolean =>
  part(chip, 'menu-button').getAttribute('aria-expanded') === 'true';

const ITEM = '<button slot="menu">Edit</button>';

afterEach(() => {
  WarChip.features = original;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('late removal: two clicks and Delete give one war-remove', async () => {
  const { arrive } = late('removal');
  const chip = await add({ label: 'A', variant: 'input' });
  const removed = listen(chip, 'war-remove');
  part(chip, 'remove').click();
  part(chip, 'remove').click();
  press(part(chip, 'control'), 'Delete');
  expect(removed).not.toHaveBeenCalled();
  chip.addEventListener('war-remove', () => chip.remove());
  await arrive();
  expect(removed).toHaveBeenCalledTimes(1);
});

test.each(['disabled', 'readonly', 'removed'])(
  'late removal does nothing once the chip is %s',
  async (state) => {
    const { arrive } = late('removal');
    const chip = await add({ label: 'A', removable: '' });
    const removed = listen(chip, 'war-remove');
    part(chip, 'remove').click();
    if (state === 'removed') chip.remove();
    else chip.setAttribute(state, '');
    await arrive();
    expect(removed).not.toHaveBeenCalled();
  },
);

test('a failed removal load leaves the chip and the next click asks again', async () => {
  const load = failing('removal');
  const chip = await add({ label: 'A', removable: '' });
  const removed = listen(chip, 'war-remove');
  await vi.dynamicImportSettled();
  part(chip, 'remove').click();
  await vi.dynamicImportSettled();
  await tick();
  expect(load).toHaveBeenCalledTimes(2);
  expect(chip.isConnected).toBe(true);
  expect(removed).toHaveBeenCalledTimes(1);
});

test('a failed removal request is dropped and asked again by the next one', async () => {
  const load = vi
    .fn<() => Promise<object>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementation(() => real('removal'));
  fresh('removal', load);
  const chip = await add({ label: 'A', removable: '' });
  const removed = listen(chip, 'war-remove');
  part(chip, 'remove').click();
  await tick();
  expect(removed).not.toHaveBeenCalled();
  part(chip, 'remove').click();
  await vi.dynamicImportSettled();
  await tick();
  expect(removed).toHaveBeenCalledTimes(1);
});

test('removable before or after connect, and variant input, ask for the code without a click', async () => {
  const cases: Record<string, string>[] = [
    { removable: '' },
    { variant: 'input' },
  ];
  for (const attributes of cases) {
    const { load } = late('removal');
    await add({ label: 'A', ...attributes });
    expect(load).toHaveBeenCalledTimes(1);
  }
  const { load } = late('removal');
  const chip = await add({ label: 'A' });
  expect(load).not.toHaveBeenCalled();
  chip.removable = true;
  await tick();
  expect(load).toHaveBeenCalledTimes(1);
});

test.each([
  ['ArrowDown', 'first'],
  ['ArrowUp', 'last'],
])(
  'late menu: %s is prevented at once and opens on arrival',
  async (key, end) => {
    const { arrive } = late('menuPosition');
    const chip = await add(
      { label: 'A', menu: '' },
      `<button slot="menu">first</button><button slot="menu">last</button>`,
    );
    const event = press(part(chip, 'menu-button'), key);
    expect(event.defaultPrevented).toBe(true);
    expect(isMenuOpen(chip)).toBe(false);
    await arrive();
    await chip.updateComplete;
    await tick();
    expect(isMenuOpen(chip)).toBe(true);
    expect(document.activeElement?.textContent).toBe(end);
  },
);

test('a failed menu load is asked again by the next click', async () => {
  const load = failing('menuPosition');
  const chip = await add({ label: 'A', menu: '' }, ITEM);
  part(chip, 'menu-button').click();
  await vi.dynamicImportSettled();
  await tick();
  expect(load).toHaveBeenCalledTimes(2);
  expect(isMenuOpen(chip)).toBe(true);
});

test('a late announcement is still made after the chip left the page', async () => {
  const { arrive } = late('announce');
  const chip = await add({ label: 'A', 'announce-level': 'brief' });
  const announced = listen(chip, 'war-announce');
  chip.announce('Saved');
  chip.remove();
  await arrive();
  await vi.waitFor(() => expect(announced).toHaveBeenCalledTimes(1));
});

test('a failed announcement load is asked again by the next message', async () => {
  const load = failing('announce');
  const chip = await add({ label: 'A', 'announce-level': 'brief' });
  const announced = listen(chip, 'war-announce');
  chip.announce('Saved');
  await vi.dynamicImportSettled();
  await vi.waitFor(() => expect(announced).toHaveBeenCalledTimes(1));
  expect(load).toHaveBeenCalledTimes(2);
});

test('late tooltip: focus before the code arrives opens it on arrival', async () => {
  const { arrive } = late('tooltip');
  const chip = await add({ label: 'A', tooltip: 'Hint' });
  const toggled = listen(chip, 'war-chip-tooltip-toggle');
  part(chip, 'control').focus();
  expect(toggled).not.toHaveBeenCalled();
  await arrive();
  expect(toggled).toHaveBeenCalledTimes(1);
});

test('late observers: a chip that left during the load is not observed', async () => {
  const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
  const { arrive } = late('observers');
  const gone = await add({ label: 'A', 'resize-mode': 'observe' });
  gone.remove();
  await arrive();
  expect(observe).not.toHaveBeenCalled();
});

test('late observers start for a chip that stayed; a failed load keeps it usable', async () => {
  const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
  const { arrive } = late('observers');
  const chip = await add({ label: 'A', 'resize-mode': 'observe' });
  expect(observe).not.toHaveBeenCalled();
  await arrive();
  expect(observe).toHaveBeenCalledWith(chip);
  const load = failing('observers');
  const other = await add({ label: 'B', 'resize-mode': 'observe' });
  await vi.dynamicImportSettled();
  expect(part(other, 'control')).not.toBeNull();
  other.resizeMode = 'adapt';
  await vi.dynamicImportSettled();
  await tick();
  expect(load).toHaveBeenCalledTimes(2);
});
