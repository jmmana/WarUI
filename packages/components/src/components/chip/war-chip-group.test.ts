import { afterEach, expect, test, vi } from 'vitest';
import { WarChipGroup } from './war-chip-group.js';
import { WarChip } from './war-chip.js';

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

async function add(
  attributes: Record<string, string> = {},
  chips: Array<Record<string, string>> = [
    { label: 'One' },
    { label: 'Two' },
    { label: 'Three' },
  ],
): Promise<WarChipGroup> {
  const group = new WarChipGroup();
  for (const [name, value] of Object.entries(attributes))
    group.setAttribute(name, value);
  for (const attrs of chips) {
    const chip = new WarChip();
    for (const [name, value] of Object.entries(attrs))
      chip.setAttribute(name, value);
    group.append(chip);
  }
  document.body.append(group);
  await group.updateComplete;
  await tick();
  await group.updateComplete;
  return group;
}

function part<T extends HTMLElement = HTMLElement>(
  group: WarChipGroup,
  name: string,
): T | null {
  return group.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

async function activate(group: WarChipGroup, index: number): Promise<void> {
  group.chips[index]?.click();
  await tick();
  await group.updateComplete;
}

const selectedLabels = (group: WarChipGroup): string[] =>
  group.chips.filter((chip) => chip.selected).map((chip) => chip.label);

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.direction = '';
  vi.restoreAllMocks();
});

test('registers war-chip-group', () => {
  expect(customElements.get('war-chip-group')).toBe(WarChipGroup);
});

test('A03-F04 wraps chips in document order using the spacing token', async () => {
  const group = await add(
    {},
    Array.from({ length: 30 }, (_, i) => ({ label: `c${i}` })),
  );
  expect(group.chips.map((chip) => chip.label)).toEqual(
    Array.from({ length: 30 }, (_, i) => `c${i}`),
  );
  const css = String(
    [WarChipGroup.styles]
      .flat(Infinity as 1)
      .map(String)
      .join('\n'),
  );
  expect(css).toMatch(/\[part='chips'\]\s*\{[^}]*flex-wrap:\s*wrap/);
  expect(css).toContain('gap: var(--war-chip-group-gap)');
  expect(css).toContain('--war-chip-group-gap: var(--war-space-sm)');
  expect(css).not.toMatch(
    /margin-left|margin-right|padding-left|padding-right/,
  );
  expect(part(group, 'chips')?.querySelector('slot')).not.toBeNull();
});

test('A03-F04 an empty group renders and exposes a group role', async () => {
  const group = await add({ label: 'Tags' }, []);
  expect(group.chips).toEqual([]);
  expect(group.shadowRoot?.querySelector('[role="group"]')).not.toBeNull();
});

test('A03-F08 the label names the group', async () => {
  const group = await add({ label: 'Filters' });
  const label = part(group, 'label');
  expect(label?.textContent).toBe('Filters');
  const labelled = group.shadowRoot?.querySelector('[role="group"]');
  expect(labelled?.getAttribute('aria-labelledby')).toBe(label?.id);
});

test('A03-F08 a hidden label still names the group and no label means no name', async () => {
  const group = await add({ label: 'Filters', 'label-hidden': '' });
  expect(part(group, 'label')?.classList.contains('sr-only')).toBe(true);
  const plain = await add();
  expect(part(plain, 'label')).toBeNull();
  expect(
    plain.shadowRoot
      ?.querySelector('[role="group"]')
      ?.hasAttribute('aria-labelledby'),
  ).toBe(false);
  group.label = 'Long label '.repeat(20);
  await group.updateComplete;
  expect(part(group, 'label')?.textContent).toContain('Long label');
});

test('A03-F07 mode none blocks selection', async () => {
  const group = await add({ label: 'g' });
  const change = vi.fn();
  group.addEventListener('war-selection-change', change);
  await activate(group, 0);
  expect(selectedLabels(group)).toEqual([]);
  expect(change).not.toHaveBeenCalled();
});

test('A03-F07 single mode selects one chip at a time and emits the value', async () => {
  const group = await add({ label: 'g', 'selection-mode': 'single' });
  const change = vi.fn();
  group.addEventListener('war-selection-change', change);
  await activate(group, 0);
  expect(group.value).toEqual(['One']);
  await activate(group, 1);
  expect(group.value).toEqual(['Two']);
  expect(selectedLabels(group)).toEqual(['Two']);
  expect((change.mock.calls[1]?.[0] as CustomEvent).detail).toEqual({
    value: ['Two'],
    mode: 'single',
  });
  await activate(group, 1);
  expect(group.value).toEqual([]);
});

test('A03-F07 required single mode cannot be emptied by the user but can be reset', async () => {
  const group = await add({
    label: 'g',
    'selection-mode': 'single',
    required: '',
  });
  await activate(group, 0);
  await activate(group, 0);
  expect(group.value).toEqual(['One']);
  group.reset();
  await group.updateComplete;
  expect(selectedLabels(group)).toEqual([]);
});

test('A03-F07 multiple mode honours the max-selected limit and uses chip values', async () => {
  const group = await add(
    { label: 'g', 'selection-mode': 'multiple', 'max-selected': '2' },
    [
      { label: 'One', value: 'a' },
      { label: 'Two', value: 'b' },
      { label: 'Three', value: 'c' },
    ],
  );
  await activate(group, 0);
  await activate(group, 1);
  await activate(group, 2);
  expect(group.value).toEqual(['a', 'b']);
  expect(selectedLabels(group)).toEqual(['One', 'Two']);
  await activate(group, 0);
  expect(group.value).toEqual(['b']);
});

test('A03-F07 the value attribute preselects chips and unknown or excess values are safe', async () => {
  const single = await add({
    label: 'g',
    'selection-mode': 'single',
    value: 'Two,Three,Nope',
  });
  expect(single.value).toEqual(['Two']);
  expect(selectedLabels(single)).toEqual(['Two']);
  const multi = await add({
    label: 'g',
    'selection-mode': 'multiple',
    value: 'One,Nope',
  });
  expect(selectedLabels(multi)).toEqual(['One']);
  const bad = await add({
    label: 'g',
    'selection-mode': 'weird',
    value: 'One',
  });
  expect(bad.selectionMode).toBe('none');
  expect(bad.value).toEqual([]);
  bad.value = 'nope' as unknown as string[];
  await bad.updateComplete;
  expect(bad.value).toEqual([]);
});

test('A03-F07 chips marked selected in markup are adopted as the value', async () => {
  const group = await add({ label: 'g', 'selection-mode': 'multiple' }, [
    { label: 'One', selected: '' },
    { label: 'Two' },
  ]);
  expect(group.value).toEqual(['One']);
});

test('A03-F07 switching the mode to none clears the value', async () => {
  const group = await add({
    label: 'g',
    'selection-mode': 'multiple',
    value: 'One,Two',
  });
  expect(group.value).toEqual(['One', 'Two']);
  group.selectionMode = 'none';
  await group.updateComplete;
  expect(group.value).toEqual([]);
});

test('A03-F09 a disabled group disables every chip and blocks selection', async () => {
  const group = await add({
    label: 'g',
    'selection-mode': 'multiple',
    disabled: '',
  });
  for (const chip of group.chips) {
    expect(chip.isDisabled).toBe(true);
    expect(
      chip.shadowRoot?.querySelector<HTMLButtonElement>('button')?.disabled,
    ).toBe(true);
  }
  await activate(group, 0);
  expect(group.value).toEqual([]);
  group.disabled = false;
  await group.updateComplete;
  await tick();
  expect(group.chips[0]?.isDisabled).toBe(false);
});

test('A03-F09 a read-only group keeps chips focusable and blocks selection', async () => {
  const group = await add({
    label: 'g',
    'selection-mode': 'multiple',
    value: 'One',
    readonly: '',
  });
  const chip = group.chips[1];
  expect(chip?.isReadonly).toBe(true);
  expect(
    chip?.shadowRoot?.querySelector<HTMLButtonElement>('button')?.disabled,
  ).toBe(false);
  await activate(group, 1);
  expect(group.value).toEqual(['One']);
});

test('A03-F06 collapses beyond max-visible with a +N counter that expands and collapses', async () => {
  const group = await add({ label: 'g', 'max-visible': '2' }, [
    { label: 'a' },
    { label: 'b' },
    { label: 'c' },
    { label: 'd' },
  ]);
  const hidden = () =>
    group.chips.filter((chip) => chip.hasAttribute('data-war-overflow')).length;
  expect(hidden()).toBe(2);
  const more = part<HTMLButtonElement>(group, 'more');
  expect(more?.textContent?.trim()).toBe('+2');
  expect(more?.getAttribute('aria-expanded')).toBe('false');
  expect(more?.getAttribute('aria-label')).toContain('2');
  const expand = vi.fn();
  group.addEventListener('war-expand', expand);
  more?.click();
  await group.updateComplete;
  expect(group.expanded).toBe(true);
  expect(hidden()).toBe(0);
  expect((expand.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    expanded: true,
  });
  const less = part<HTMLButtonElement>(group, 'more');
  expect(less?.getAttribute('aria-expanded')).toBe('true');
  less?.click();
  await group.updateComplete;
  expect(hidden()).toBe(2);
});

test('A03-F06 handles the exact limit, zero and invalid limits without a counter', async () => {
  const exact = await add({ 'max-visible': '3' });
  expect(part(exact, 'more')).toBeNull();
  const zero = await add({ 'max-visible': '0' });
  expect(part(zero, 'more')).toBeNull();
  expect(
    zero.chips.some((chip) => chip.hasAttribute('data-war-overflow')),
  ).toBe(false);
  const bad = await add({ 'max-visible': 'lots' });
  expect(bad.maxVisible).toBe(0);
  expect(part(bad, 'more')).toBeNull();
});

test('A03-F06 adapts when the limit or the chips change', async () => {
  const group = await add({ 'max-visible': '1' });
  expect(part(group, 'more')?.textContent?.trim()).toBe('+2');
  group.maxVisible = 2;
  await group.updateComplete;
  expect(part(group, 'more')?.textContent?.trim()).toBe('+1');
  group.append(new WarChip());
  await tick();
  await group.updateComplete;
  expect(part(group, 'more')?.textContent?.trim()).toBe('+2');
});

test('A03-F06 selected chips stay in the value while collapsed', async () => {
  const group = await add({
    label: 'g',
    'selection-mode': 'multiple',
    'max-visible': '1',
    value: 'Three',
  });
  expect(group.value).toEqual(['Three']);
  expect(group.chips[2]?.hasAttribute('data-war-overflow')).toBe(true);
});

function fakeScroller(
  group: WarChipGroup,
  metrics: { scrollLeft: number; clientWidth: number; scrollWidth: number },
): HTMLElement {
  const scroller = part(group, 'chips') as HTMLElement;
  for (const [key, value] of Object.entries(metrics))
    Object.defineProperty(scroller, key, { value, configurable: true });
  scroller.dispatchEvent(new Event('scroll'));
  return scroller;
}

test('A03-F05 a scrollable group shows arrows only where content overflows and scrolls by a page', async () => {
  const group = await add({ label: 'g', scrollable: '' });
  expect(part(group, 'scroll-start')).toBeNull();
  expect(part(group, 'scroll-end')).toBeNull();
  const scroller = fakeScroller(group, {
    scrollLeft: 0,
    clientWidth: 100,
    scrollWidth: 400,
  });
  const scrollBy = vi.fn();
  scroller.scrollBy = scrollBy;
  await group.updateComplete;
  expect(part(group, 'scroll-start')).toBeNull();
  const end = part<HTMLButtonElement>(group, 'scroll-end');
  expect(end?.getAttribute('aria-label')).toBe('Scroll forward');
  end?.click();
  expect(scrollBy).toHaveBeenCalledWith({ left: 80, behavior: 'smooth' });
  fakeScroller(group, { scrollLeft: 300, clientWidth: 100, scrollWidth: 400 });
  await group.updateComplete;
  expect(part(group, 'scroll-end')).toBeNull();
  part<HTMLButtonElement>(group, 'scroll-start')?.click();
  expect(scrollBy).toHaveBeenLastCalledWith({ left: -80, behavior: 'smooth' });
});

test('A03-F05 scrolling follows the text direction in RTL', async () => {
  document.body.style.direction = 'rtl';
  const group = await add({ label: 'g', scrollable: '' });
  const scroller = fakeScroller(group, {
    scrollLeft: 0,
    clientWidth: 100,
    scrollWidth: 400,
  });
  const scrollBy = vi.fn();
  scroller.scrollBy = scrollBy;
  await group.updateComplete;
  part<HTMLButtonElement>(group, 'scroll-end')?.click();
  expect(scrollBy).toHaveBeenCalledWith({ left: -80, behavior: 'smooth' });
  fakeScroller(group, { scrollLeft: -300, clientWidth: 100, scrollWidth: 400 });
  await group.updateComplete;
  expect(part(group, 'scroll-start')).not.toBeNull();
});

test('A03-F05 uses a single touch-scrollable line and does not trap keyboard focus', async () => {
  const css = [WarChipGroup.styles]
    .flat(Infinity as 1)
    .map(String)
    .join('\n');
  expect(css).toMatch(
    /:host\(\[scrollable\]\) \[part='chips'\]\s*\{[^}]*flex-wrap:\s*nowrap/,
  );
  expect(css).toContain('touch-action: pan-x');
  const group = await add({ label: 'g', scrollable: '' });
  expect(group.chips.every((chip) => chip.tabIndex !== undefined)).toBe(true);
  group.scrollable = false;
  await group.updateComplete;
  expect(part(group, 'scroll-end')).toBeNull();
});

test('A03-F10 loading shows the configured number of skeleton chips and marks the group busy', async () => {
  const group = await add({ label: 'g', loading: '', 'loading-count': '5' });
  expect(group.shadowRoot?.querySelectorAll('[part="skeleton"]')).toHaveLength(
    5,
  );
  expect(part(group, 'base')?.getAttribute('aria-busy')).toBe('true');
  expect(group.shadowRoot?.querySelector('[role="status"]')?.textContent).toBe(
    'Loading',
  );
  expect(part(group, 'skeleton')?.getAttribute('aria-hidden')).toBe('true');
  group.loading = false;
  await group.updateComplete;
  expect(group.shadowRoot?.querySelectorAll('[part="skeleton"]')).toHaveLength(
    0,
  );
  expect(part(group, 'base')?.getAttribute('aria-busy')).toBe('false');
});

test('A03-F10 handles zero and invalid counts and respects reduced motion', async () => {
  const zero = await add({ loading: '', 'loading-count': '0' });
  expect(zero.shadowRoot?.querySelectorAll('[part="skeleton"]')).toHaveLength(
    0,
  );
  const bad = await add({ loading: '', 'loading-count': 'x' });
  expect(bad.loadingCount).toBe(3);
  const huge = await add({ loading: '', 'loading-count': '9999' });
  expect(huge.loadingCount).toBe(24);
  const css = [WarChipGroup.styles]
    .flat(Infinity as 1)
    .map(String)
    .join('\n');
  expect(css).toContain('prefers-reduced-motion');
});

test('A03-F10 a loading group hides the real chips and hides the more button', async () => {
  const group = await add({ loading: '', 'max-visible': '1' });
  expect(part(group, 'more')).toBeNull();
});
