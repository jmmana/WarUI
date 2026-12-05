import { afterEach, expect, test, vi } from 'vitest';
import { WarAvatar } from './war-avatar.js';
import { WarAvatarGroup } from './war-avatar-group.js';

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

async function add(
  attributes: Record<string, string> = {},
  count = 5,
): Promise<WarAvatarGroup> {
  const group = new WarAvatarGroup();
  group.setAttribute('label', 'Members');
  for (const [name, value] of Object.entries(attributes))
    group.setAttribute(name, value);
  for (let i = 0; i < count; i += 1) {
    const avatar = new WarAvatar();
    avatar.setAttribute('name', `Person ${i}`);
    group.append(avatar);
  }
  document.body.append(group);
  await group.updateComplete;
  await tick();
  await group.updateComplete;
  return group;
}

const part = (group: WarAvatarGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;
const visible = (group: WarAvatarGroup): WarAvatar[] =>
  group.avatars.filter((a) => !a.hasAttribute('data-war-overflow'));
const cssOf = (): string =>
  (WarAvatarGroup.styles as unknown as Array<{ cssText?: string }>)
    .map((s) => s.cssText ?? '')
    .join('');

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.direction = '';
  vi.restoreAllMocks();
});

test('AVAT-A07 group arrow navigation follows inherited RTL direction', async () => {
  const group = await add({ dir: 'rtl' }, 3);
  const avatars = group.avatars;
  const focus = vi.spyOn(avatars[1]!, 'focus');
  avatars[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true }));
  expect(focus).toHaveBeenCalled();
});

test('registers war-avatar-group and exposes a labelled list', async () => {
  expect(customElements.get('war-avatar-group')).toBe(WarAvatarGroup);
  const group = await add();
  const list = part(group, 'base');
  expect(list?.getAttribute('role')).toBe('list');
  expect(list?.getAttribute('aria-label')).toBe('Members');
  expect(group.avatars.every((a) => a.getAttribute('role') === 'listitem')).toBe(
    true,
  );
});

test(
  'AVAT-A05-F06 exposes each item position, set size and selection state',
  async () => {
    const group = await add({ 'selection-mode': 'single' }, 3);
    const [first, second, third] = group.avatars;
    expect(first?.getAttribute('aria-posinset')).toBe('1');
    expect(second?.getAttribute('aria-posinset')).toBe('2');
    expect(third?.getAttribute('aria-posinset')).toBe('3');
    expect(
      group.avatars.every(
        (avatar) => avatar.getAttribute('aria-setsize') === '3',
      ),
    ).toBe(true);

    second!.selected = true;
    await second!.updateComplete;
    expect(
      second!.shadowRoot
        ?.querySelector('[part="base"]')
        ?.getAttribute('aria-pressed'),
    ).toBe('true');

    third!.remove();
    await group.updateComplete;
    await tick();
    expect(first?.getAttribute('aria-setsize')).toBe('2');
    expect(second?.getAttribute('aria-posinset')).toBe('2');
  },
);

test('AVAT-A04-F07 maps data records into reusable avatar children', async () => {
  const group = await add({}, 0);
  group.fields = { name: 'fullName', value: 'key', src: 'photo', subtitle: 'role' };
  group.items = [
    { key: 'ada', fullName: 'Ada Lovelace', photo: '/ada.png', role: 'Mathematician' },
    { key: 'grace', fullName: 'Grace Hopper', photo: '/grace.png', role: 'Engineer' },
  ];
  await group.updateComplete;
  await tick();
  const [ada, grace] = group.avatars;
  expect(ada?.name).toBe('Ada Lovelace');
  expect(ada?.resolvedValue).toBe('ada');
  expect(ada?.src).toBe('/ada.png');
  expect(ada?.subtitle).toBe('Mathematician');
  expect(grace?.name).toBe('Grace Hopper');
  const firstNode = ada;
  group.items = [{ key: 'ada', fullName: 'Ada Byron', photo: '/ada-2.png', role: 'Author' }];
  await group.updateComplete;
  await tick();
  expect(group.avatars).toHaveLength(1);
  expect(group.avatars[0]).toBe(firstNode);
  expect(group.avatars[0]?.name).toBe('Ada Byron');
});

test('AVAT-A04-F07 empty records remove generated avatars but preserve authored children', async () => {
  const group = await add({}, 0);
  const authored = new WarAvatar();
  authored.name = 'Authored';
  group.append(authored);
  group.items = [{ name: 'Generated' }];
  await group.updateComplete;
  await tick();
  group.items = [];
  await group.updateComplete;
  await tick();
  expect(group.avatars).toEqual([authored]);
});

test('A03-F01 stacks avatars with a configurable overlap and the last on top', async () => {
  const group = await add({ overlap: '40' });
  const style = part(group, 'base')?.getAttribute('style') ?? '';
  expect(style).toContain('--war-avatar-group-overlap: 0.4');
  expect(group.layout).toBe('stack');
  expect(visible(group)[0]?.hasAttribute('data-war-first')).toBe(true);
  expect(group.avatars[1]?.hasAttribute('data-war-first')).toBe(false);
  // later siblings paint above earlier ones: every avatar is positioned, none has a z-index
  expect(cssOf()).toContain('margin-inline-start');
  expect(cssOf()).not.toMatch(/::slotted\([^)]*\)\s*{[^}]*z-index/);
});

test('A03-F01 invalid overlap is clamped or defaulted, one item works', async () => {
  const huge = await add({ overlap: '500' }, 1);
  expect(huge.overlap).toBe(80);
  const bad = await add({ overlap: 'abc' }, 1);
  expect(bad.overlap).toBe(25);
  const negative = await add({ overlap: '-5' }, 1);
  expect(negative.overlap).toBe(0);
  expect(visible(huge)).toHaveLength(1);
});

test('A03-F01 stacking uses logical properties so RTL mirrors it', () => {
  expect(cssOf()).toContain('margin-inline-start');
  expect(cssOf()).not.toMatch(/margin-left|margin-right/);
});

test('A03-F01 the group size is given to every avatar', async () => {
  const group = await add({ size: 'lg' }, 3);
  expect(group.avatars.every((a) => a.size === 'lg')).toBe(true);
  const bad = await add({ size: 'giant' }, 2);
  expect(bad.size).toBe('md');
});

test('A03-F02 max limits the visible avatars and shows a plus counter', async () => {
  const group = await add({ max: '3' }, 5);
  expect(visible(group)).toHaveLength(3);
  const counter = part(group, 'overflow');
  expect(counter?.textContent?.trim()).toBe('+2');
  expect(counter?.getAttribute('aria-label')).toBe('2 more');
  expect(group.hiddenCount).toBe(2);
});

test('A03-F02 exact limit, zero and invalid max show no counter', async () => {
  expect(part(await add({ max: '5' }, 5), 'overflow')).toBeNull();
  expect(part(await add({ max: '0' }, 5), 'overflow')).toBeNull();
  const bad = await add({ max: 'x' }, 5);
  expect(part(bad, 'overflow')).toBeNull();
  expect(visible(bad)).toHaveLength(5);
});

test('A03-F02 huge hidden counts are abbreviated, the label keeps the number', async () => {
  const group = await add({ max: '1' }, 1200);
  const counter = part(group, 'overflow');
  expect(counter?.textContent?.trim()).toBe('+999+');
  expect(counter?.getAttribute('aria-label')).toContain('1,199');
});

test('A03-F02 the counter is clickable and reports the hidden people', async () => {
  const group = await add({ max: '2', 'overflow-label': 'Show {count} hidden' }, 4);
  const details: unknown[] = [];
  group.addEventListener('war-overflow', (e) =>
    details.push((e as CustomEvent).detail),
  );
  const counter = part(group, 'overflow') as HTMLButtonElement;
  expect(counter.getAttribute('aria-label')).toBe('Show 2 hidden');
  counter.click();
  expect(details[0]).toEqual({
    count: 2,
    names: ['Person 2', 'Person 3'],
    values: ['Person 2', 'Person 3'],
  });
});

test('A03-F11 layouts switch between stack, row, grid and list; invalid falls back', async () => {
  for (const layout of ['row', 'grid', 'list', 'stack'] as const) {
    const group = await add({ layout }, 3);
    expect(group.getAttribute('layout')).toBe(layout);
  }
  const bad = await add({ layout: 'zigzag' }, 3);
  expect(bad.layout).toBe('stack');
  const css = cssOf();
  expect(css).toContain("layout='grid'");
  expect(css).toContain("layout='list'");
  expect(css).toContain('flex-direction: column');
});

test('A03-F11 spacing and wrapping are configurable', async () => {
  const group = await add({ layout: 'row', spacing: 'lg', wrap: '' }, 20);
  expect(group.getAttribute('spacing')).toBe('lg');
  expect(group.wrap).toBe(true);
  expect(cssOf()).toContain("[layout='row'][wrap]");
  expect(cssOf()).toContain('flex-wrap: wrap');
  const bad = await add({ layout: 'row', spacing: 'huge' }, 2);
  expect(bad.spacing).toBe('sm');
});

test('A03-F12 the add button is optional and emits war-add', async () => {
  const without = await add({}, 2);
  expect(part(without, 'add')).toBeNull();
  const group = await add({ 'add-button': '', 'add-label': 'Invite' }, 2);
  const handler = vi.fn();
  group.addEventListener('war-add', handler);
  const button = part(group, 'add') as HTMLButtonElement;
  expect(button.getAttribute('aria-label')).toBe('Invite');
  button.click();
  expect(handler).toHaveBeenCalledTimes(1);
});

test('A03-F12 a disabled or full group ignores the add button', async () => {
  const disabled = await add({ 'add-button': '', disabled: '' }, 2);
  const handler = vi.fn();
  disabled.addEventListener('war-add', handler);
  const button = part(disabled, 'add') as HTMLButtonElement;
  expect(button.getAttribute('aria-disabled')).toBe('true');
  button.click();
  const full = await add({ 'add-button': '', capacity: '2' }, 2);
  full.addEventListener('war-add', handler);
  expect(full.full).toBe(true);
  (part(full, 'add') as HTMLButtonElement).click();
  expect(handler).not.toHaveBeenCalled();
});

test('A03-F12 the add button follows the last avatar and is keyboard reachable', async () => {
  const group = await add({ 'add-button': '' }, 2);
  const button = part(group, 'add') as HTMLButtonElement;
  expect(button.localName).toBe('button');
  expect(button.getAttribute('tabindex')).toBe('0');
});

test('A03-F06 single mode keeps one selected avatar and reports it', async () => {
  const group = await add({ 'selection-mode': 'single' }, 3);
  const details: unknown[] = [];
  group.addEventListener('war-selection-change', (e) =>
    details.push((e as CustomEvent).detail),
  );
  group.avatars[0]?.shadowRoot?.querySelector<HTMLElement>('button')?.click();
  await group.updateComplete;
  group.avatars[1]?.shadowRoot?.querySelector<HTMLElement>('button')?.click();
  await group.updateComplete;
  expect(group.value).toEqual(['Person 1']);
  expect(details).toHaveLength(2);
  expect(details[1]).toEqual({
    value: ['Person 1'],
    mode: 'single',
  });
});

test('A03-F06 multiple mode honours max-selected and reset clears', async () => {
  const group = await add(
    { 'selection-mode': 'multiple', 'max-selected': '2' },
    4,
  );
  for (const index of [0, 1, 2])
    group.avatars[index]?.shadowRoot?.querySelector<HTMLElement>('button')?.click();
  await group.updateComplete;
  expect(group.value).toEqual(['Person 0', 'Person 1']);
  group.reset();
  expect(group.value).toEqual([]);
});

test('A03-F06 invalid selection mode behaves as none', async () => {
  const group = await add({ 'selection-mode': 'bogus' }, 2);
  expect(group.selectionMode).toBe('none');
  expect(group.avatars[0]?.selectable).toBe(false);
});

test('group disabled disables the avatars and restores them afterwards', async () => {
  const group = await add({ disabled: '' }, 2);
  expect(group.avatars.every((a) => a.disabled)).toBe(true);
  group.disabled = false;
  await group.updateComplete;
  expect(group.avatars.every((a) => !a.disabled)).toBe(true);
});
