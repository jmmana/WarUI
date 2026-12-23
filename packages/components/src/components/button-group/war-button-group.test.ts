import { afterEach, expect, test, vi } from 'vitest';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import { WarButtonGroup } from './war-button-group.js';

function button(text: string, attrs: Record<string, string> = {}): WarButton {
  const el = document.createElement('war-button') as WarButton;
  el.textContent = text;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

async function make(
  attrs: Record<string, string> = {},
  labels: string[] = ['One', 'Two', 'Three'],
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Actions');
  for (const [name, value] of Object.entries(attrs)) group.setAttribute(name, value);
  group.append(...labels.map((text) => button(text)));
  document.body.append(group);
  await group.updateComplete;
  return group;
}

const pos = (el: Element): string | null => el.getAttribute('data-war-group-position');
const part = (group: WarButtonGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;
const kids = (group: WarButtonGroup): WarButton[] => [
  ...group.querySelectorAll<WarButton>(':scope > war-button'),
];

afterEach(() => {
  document.body.replaceChildren();
  WarButtonGroup.development = false;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('BUTTO-A01-F01 registers war-button-group and renders a labelled group', async () => {
  const group = await make();
  expect(customElements.get('war-button-group')).toBe(WarButtonGroup);
  const inner = part(group, 'group');
  expect(inner?.getAttribute('role')).toBe('group');
  expect(inner?.getAttribute('aria-labelledby')).toBe('label');
  expect(part(group, 'label')?.textContent).toBe('Actions');
});

test('BUTTO-A01-F01 marks first, middle and last buttons and attaches them by default', async () => {
  const group = await make();
  expect(kids(group).map(pos)).toEqual(['first', 'middle', 'last']);
  expect(part(group, 'group')?.hasAttribute('data-attached')).toBe(true);
});

test('BUTTO-A01-F01 one button is only and updates when buttons are added or removed', async () => {
  const group = await make({}, ['Solo']);
  expect(pos(kids(group)[0]!)).toBe('only');
  group.append(button('Two'));
  group.querySelector('war-button')?.dispatchEvent(new Event('x'));
  group.shadowRoot?.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await group.updateComplete;
  expect(kids(group).map(pos)).toEqual(['first', 'last']);
  kids(group)[0]!.remove();
  group.shadowRoot?.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await group.updateComplete;
  expect(pos(kids(group)[0]!)).toBe('only');
});

test('BUTTO-A01-F01 buttons that are hidden do not take a corner position', async () => {
  const group = await make();
  kids(group)[0]!.hidden = true;
  group.requestUpdate();
  await group.updateComplete;
  expect(kids(group).map(pos)).toEqual([null, 'first', 'last']);
});

test('BUTTO-A01-F01 non-button children are left alone and removed buttons are released', async () => {
  const group = await make({ size: 'sm' });
  // The shared size loads the buttons' size feature on demand.
  await Promise.all(kids(group).map((el) => el.updateComplete));
  const span = document.createElement('span');
  group.append(span);
  const first = kids(group)[0]!;
  group.requestUpdate();
  await group.updateComplete;
  expect(span.attributes.length).toBe(0);
  first.remove();
  group.shadowRoot?.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await group.updateComplete;
  expect(first.hasAttribute('data-war-group-position')).toBe(false);
  await first.updateComplete;
  expect(first.getAttribute('size')).toBe('md');
});

test('BUTTO-A01-F02 orientation defaults to horizontal, reflects and rejects invalid values', async () => {
  const group = await make();
  expect(part(group, 'group')?.getAttribute('data-axis')).toBe('x');
  group.orientation = 'vertical';
  await group.updateComplete;
  expect(group.getAttribute('orientation')).toBe('vertical');
  expect(part(group, 'group')?.getAttribute('data-axis')).toBe('y');
  group.setAttribute('orientation', 'diagonal');
  await group.updateComplete;
  expect(group.orientation).toBe('horizontal');
  expect(part(group, 'group')?.getAttribute('data-axis')).toBe('x');
});

test('BUTTO-A01-F02 vertical groups stretch every button to the same width', async () => {
  const group = await make({ orientation: 'vertical' });
  expect(kids(group).every((el) => el.hasAttribute('data-war-group-position'))).toBe(true);
  group.block = true;
  await group.updateComplete;
  expect(kids(group).every((el) => el.hasAttribute('full-width'))).toBe(true);
});

test('BUTTO-A01-F03 attached="false" spaces the buttons and gap picks a token', async () => {
  const group = await make({ attached: 'false' });
  const inner = part(group, 'group')!;
  expect(inner.hasAttribute('data-attached')).toBe(false);
  expect(inner.getAttribute('style')).toContain('var(--war-space-sm)');
  group.gap = 'lg';
  await group.updateComplete;
  expect(inner.getAttribute('style')).toContain('var(--war-space-lg)');
  group.gap = 'none';
  await group.updateComplete;
  expect(inner.getAttribute('style')).toContain('--war-group-gap: 0');
});

test('BUTTO-A01-F03 an invalid gap is ignored and attached is true when the attribute is present', async () => {
  const group = await make({ gap: 'huge', attached: '' });
  expect(group.gap).toBeUndefined();
  expect(group.attached).toBe(true);
  expect(part(group, 'group')?.getAttribute('style')).toContain('var(--war-space-sm)');
});

test('BUTTO-A01-F04 block and equal-width flags reach the layout and truncate long labels', async () => {
  const group = await make({}, ['A very long label that must not overflow']);
  const inner = part(group, 'group')!;
  expect(inner.hasAttribute('data-truncate')).toBe(false);
  group.block = true;
  await group.updateComplete;
  expect(inner.hasAttribute('data-block')).toBe(true);
  expect(inner.hasAttribute('data-truncate')).toBe(true);
  group.block = false;
  group.equalWidth = true;
  await group.updateComplete;
  expect(inner.hasAttribute('data-equal')).toBe(true);
  expect(inner.hasAttribute('data-truncate')).toBe(true);
  expect(group.hasAttribute('equal-width')).toBe(true);
});

test('BUTTO-A01-F05 size, variant, tone and appearance reach every button', async () => {
  const group = await make({ size: 'lg', variant: 'secondary', tone: 'danger', appearance: 'soft' });
  await Promise.all(kids(group).map((el) => el.updateComplete));
  for (const el of kids(group)) {
    expect(el.getAttribute('size')).toBe('lg');
    expect(el.getAttribute('variant')).toBe('secondary');
    expect(el.getAttribute('tone')).toBe('danger');
    expect(el.getAttribute('appearance')).toBe('soft');
  }
});

test('BUTTO-A01-F05 a button keeps its own value and changes follow the group', async () => {
  const group = await make({ size: 'sm' });
  kids(group)[1]!.setAttribute('size', 'lg');
  group.size = 'md';
  await group.updateComplete;
  expect(kids(group).map((el) => el.getAttribute('size'))).toEqual(['md', 'lg', 'md']);
  group.size = undefined;
  await group.updateComplete;
  await Promise.all(kids(group).map((el) => el.updateComplete));
  expect(kids(group).map((el) => el.getAttribute('size'))).toEqual(['md', 'lg', 'md']);
});

test('BUTTO-A01-F05 invalid shared values are ignored', async () => {
  const group = await make({ size: 'huge', variant: 'x', tone: 'pinkish', appearance: 'glass' });
  expect(group.size).toBeUndefined();
  expect(group.variant).toBeUndefined();
  expect(group.tone).toBeUndefined();
  expect(group.appearance).toBeUndefined();
  await kids(group)[0]!.updateComplete;
  expect(kids(group)[0]!.getAttribute('size')).toBe('md');
  expect(kids(group)[0]!.hasAttribute('tone')).toBe(false);
});

class FakeResize {
  static last: FakeResize | undefined;
  constructor(readonly callback: (entries: { contentRect: { width: number } }[]) => void) {
    FakeResize.last = this;
  }
  observe(): void {}
  disconnect(): void {}
  resize(width: number): void {
    this.callback([{ contentRect: { width } }]);
  }
}

test('BUTTO-A01-F06 responsive wrap releases the joined look under the breakpoint', async () => {
  vi.stubGlobal('ResizeObserver', FakeResize);
  const group = await make({ responsive: 'wrap', breakpoint: '300' });
  const changes: unknown[] = [];
  group.addEventListener('war-responsive-change', (e) => changes.push((e as CustomEvent).detail));
  const inner = part(group, 'group')!;
  expect(inner.hasAttribute('data-wrap')).toBe(false);
  FakeResize.last!.resize(250);
  await group.updateComplete;
  expect(inner.hasAttribute('data-wrap')).toBe(true);
  expect(inner.hasAttribute('data-attached')).toBe(false);
  FakeResize.last!.resize(300);
  await group.updateComplete;
  expect(inner.hasAttribute('data-wrap')).toBe(false);
  expect(changes).toEqual([
    { mode: 'wrap', active: true },
    { mode: 'wrap', active: false },
  ]);
});

test('BUTTO-A01-F06 responsive stack switches to a column and ignores zero width and bad breakpoints', async () => {
  vi.stubGlobal('ResizeObserver', FakeResize);
  const group = await make({ responsive: 'stack', breakpoint: 'abc' });
  expect(group.breakpoint).toBe(480);
  const inner = part(group, 'group')!;
  FakeResize.last!.resize(0);
  await group.updateComplete;
  expect(inner.getAttribute('data-axis')).toBe('x');
  FakeResize.last!.resize(200);
  await group.updateComplete;
  expect(inner.getAttribute('data-axis')).toBe('y');
  expect(inner.hasAttribute('data-attached')).toBe(true);
  group.responsive = 'none';
  FakeResize.last!.resize(200);
  await group.updateComplete;
  expect(inner.getAttribute('data-axis')).toBe('x');
});

function stubWidths(group: WarButtonGroup, widths: number[], available: number): void {
  kids(group).forEach((el, index) => {
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ width: widths[index] ?? 0 } as DOMRect);
  });
  vi.spyOn(group, 'getBoundingClientRect').mockReturnValue({ width: available } as DOMRect);
}

async function overflowing(width: number, extra: Record<string, string> = {}) {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Actions');
  group.setAttribute('overflow', 'menu');
  group.append(
    button('Cut', extra),
    button('Copy', { 'data-priority': '5' }),
    button('Paste', { 'data-priority': '9' }),
    button('Delete'),
  );
  document.body.append(group);
  await group.updateComplete;
  stubWidths(group, [40, 40, 40, 40], width);
  group.requestUpdate();
  await group.updateComplete;
  await group.updateComplete;
  return group;
}

test('BUTTO-A01-F07 buttons that do not fit move into the more menu in order, lowest priority first', async () => {
  const group = await overflowing(120);
  const hidden = group.overflowedButtons.map((el) => el.textContent);
  expect(hidden).toEqual(['Cut', 'Delete']);
  expect(kids(group).filter((el) => el.hasAttribute('data-war-group-overflowed')).length).toBe(2);
  const items = [...group.shadowRoot!.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent?.trim());
  expect(items).toEqual(['Cut', 'Delete']);
});

test('BUTTO-A01-F07 everything stays visible when there is room and the trigger is not exposed', async () => {
  const group = await overflowing(1000);
  expect(group.overflowedButtons).toEqual([]);
  const more = group.shadowRoot!.querySelector<HTMLElement>('.trigger[data-kind="overflow"]')!;
  expect(more.hasAttribute('data-idle')).toBe(true);
  expect(more.getAttribute('tabindex')).toBe('-1');
});

test('BUTTO-A01-F07 the more trigger is a labelled menu button; items run the original action and close the menu', async () => {
  const group = await overflowing(120);
  const more = group.shadowRoot!.querySelector<HTMLButtonElement>('.trigger[data-kind="overflow"]')!;
  expect(more.getAttribute('aria-label')).toBe('More actions');
  expect(more.getAttribute('aria-haspopup')).toBe('menu');
  expect(more.getAttribute('aria-expanded')).toBe('false');
  const cut = kids(group)[0]!;
  const clicked = vi.fn();
  cut.addEventListener('war-click', clicked);
  // A war-click listener loads the button's activation feature on demand.
  await cut.updateComplete;
  more.click();
  await group.updateComplete;
  expect(group.openedMenu).toBe('overflow');
  expect(more.getAttribute('aria-expanded')).toBe('true');
  const items = group.shadowRoot!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
  items[0]!.click();
  await group.updateComplete;
  expect(clicked).toHaveBeenCalledTimes(1);
  expect(group.openedMenu).toBeNull();
  expect(group.shadowRoot!.activeElement).toBe(more);
});

test('BUTTO-A01-F07 disabled buttons do not run from the menu and overflow-change is announced', async () => {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Actions');
  group.setAttribute('overflow', 'menu');
  group.append(button('A'), button('B', { disabled: '' }));
  document.body.append(group);
  await group.updateComplete;
  const changes: number[] = [];
  group.addEventListener('war-overflow-change', (e) => changes.push((e as CustomEvent<{ count: number }>).detail.count));
  stubWidths(group, [60, 60], 70);
  group.requestUpdate();
  await group.updateComplete;
  await group.updateComplete;
  expect(changes).toEqual([1]);
  const clicked = vi.fn();
  kids(group)[1]!.addEventListener('click', clicked);
  group.showMenu('overflow');
  await group.updateComplete;
  const item = group.shadowRoot!.querySelector<HTMLButtonElement>('[role="menuitem"]')!;
  expect(item.getAttribute('aria-disabled')).toBe('true');
  item.click();
  expect(clicked).not.toHaveBeenCalled();
  expect(group.openedMenu).toBe('overflow');
});

test('BUTTO-A01-F07 a single button never overflows and resizing back restores the buttons', async () => {
  const solo = new WarButtonGroup();
  solo.setAttribute('label', 'Solo');
  solo.setAttribute('overflow', 'menu');
  solo.append(button('Only'));
  document.body.append(solo);
  await solo.updateComplete;
  stubWidths(solo, [500], 10);
  solo.requestUpdate();
  await solo.updateComplete;
  expect(solo.overflowedButtons).toEqual([]);

  const group = await overflowing(120);
  expect(group.overflowedButtons.length).toBe(2);
  stubWidths(group, [40, 40, 40, 40], 400);
  group.requestUpdate();
  await group.updateComplete;
  await group.updateComplete;
  expect(group.overflowedButtons).toEqual([]);
  expect(kids(group).some((el) => el.hasAttribute('data-war-group-overflowed'))).toBe(false);
});

test('BUTTO-A01-F07 the overflow menu supports arrows, Home/End, Escape and returns focus', async () => {
  const group = await overflowing(120);
  const more = group.shadowRoot!.querySelector<HTMLButtonElement>('.trigger[data-kind="overflow"]')!;
  more.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
  await group.updateComplete;
  const items = [...group.shadowRoot!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  expect(group.openedMenu).toBe('overflow');
  expect(group.shadowRoot!.activeElement).toBe(items[0]);
  const key = (k: string) =>
    group.shadowRoot!.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true }));
  key('ArrowDown');
  expect(group.shadowRoot!.activeElement).toBe(items[1]);
  key('ArrowDown');
  expect(group.shadowRoot!.activeElement).toBe(items[0]);
  key('End');
  expect(group.shadowRoot!.activeElement).toBe(items[1]);
  key('Home');
  expect(group.shadowRoot!.activeElement).toBe(items[0]);
  key('ArrowUp');
  expect(group.shadowRoot!.activeElement).toBe(items[1]);
  key('Escape');
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
  expect(group.shadowRoot!.activeElement).toBe(more);
});

test('BUTTO-A01-F07 programmatic showMenu does not move focus and menu-toggle can be canceled', async () => {
  const group = await overflowing(120);
  const before = document.activeElement;
  expect(group.showMenu('overflow')).toBe(true);
  await group.updateComplete;
  expect(document.activeElement).toBe(before);
  expect(group.shadowRoot!.activeElement).toBeNull();
  group.hideMenu();
  await group.updateComplete;
  group.addEventListener('war-menu-toggle', (e) => e.preventDefault());
  expect(group.showMenu('overflow')).toBe(false);
  expect(group.openedMenu).toBeNull();
});

test('BUTTO-A01-F07 a pointer press outside closes the menu', async () => {
  const group = await overflowing(120);
  group.showMenu('overflow');
  await group.updateComplete;
  group.shadowRoot!.querySelector('[part="panel"]')!.dispatchEvent(
    new Event('pointerdown', { bubbles: true, composed: true }),
  );
  expect(group.openedMenu).toBe('overflow');
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
});

test('BUTTO-A01-F08 separator all draws a divider before every button but the first', async () => {
  const group = await make({ separator: 'all' });
  expect(kids(group).map((el) => el.hasAttribute('data-war-group-separator'))).toEqual([false, true, true]);
  group.separator = 'none';
  await group.updateComplete;
  expect(kids(group).some((el) => el.hasAttribute('data-war-group-separator'))).toBe(false);
});

test('BUTTO-A01-F08 a bare separator attribute means all and sections follow data-group-section', async () => {
  const group = await make({ separator: '' });
  expect(group.separator).toBe('all');
  kids(group)[2]!.setAttribute('data-group-section', '');
  kids(group)[0]!.setAttribute('data-group-section', '');
  group.separator = 'sections';
  await group.updateComplete;
  expect(kids(group).map((el) => el.hasAttribute('data-war-group-separator'))).toEqual([false, false, true]);
  group.separator = 'bogus' as never;
  await group.updateComplete;
  expect(group.separator).toBe('none');
});

test('BUTTO-A01-F08 hidden buttons never leave a divider at the start', async () => {
  const group = await make({ separator: 'all' });
  kids(group)[0]!.hidden = true;
  group.requestUpdate();
  await group.updateComplete;
  expect(kids(group).map((el) => el.hasAttribute('data-war-group-separator'))).toEqual([false, false, true]);
});

test('BUTTO-A01-F09 icon-only propagates and the label becomes the tooltip', async () => {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Format');
  group.setAttribute('icon-only', '');
  group.append(button('B', { label: 'Bold' }), button('I', { label: 'Italic', title: 'Slanted' }), button('U'));
  document.body.append(group);
  await group.updateComplete;
  expect(kids(group).every((el) => el.hasAttribute('icon-only'))).toBe(true);
  expect(kids(group).map((el) => el.getAttribute('title'))).toEqual(['Bold', 'Slanted', null]);
  group.iconOnly = false;
  await group.updateComplete;
  expect(kids(group).some((el) => el.hasAttribute('icon-only'))).toBe(false);
  expect(kids(group).map((el) => el.getAttribute('title'))).toEqual([null, 'Slanted', null]);
});

test('BUTTO-A01-F09 icon-only buttons without a label warn in development', async () => {
  WarButton.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Format');
  group.setAttribute('icon-only', '');
  group.append(button('U'));
  document.body.append(group);
  await group.updateComplete;
  await kids(group)[0]!.updateComplete;
  expect(warn).toHaveBeenCalled();
});

test('BUTTO-A01-F10 the label names the group and the caption describes it', async () => {
  const group = await make({ label: 'Alignment' });
  const caption = document.createElement('span');
  caption.slot = 'caption';
  caption.textContent = 'Applies to the selection';
  group.append(caption);
  group.shadowRoot!.querySelector('slot[name="caption"]')!.dispatchEvent(new Event('slotchange'));
  await group.updateComplete;
  const inner = part(group, 'group')!;
  expect(inner.getAttribute('aria-labelledby')).toBe('label');
  expect(inner.getAttribute('aria-describedby')).toBe('caption');
  expect(part(group, 'caption')?.hasAttribute('hidden')).toBe(false);
  expect(caption.parentElement).toBe(group);
});

test('BUTTO-A01-F10 hide-label keeps the name, an empty label falls back to aria-label and warns', async () => {
  const group = await make({ 'hide-label': '' });
  expect(part(group, 'label')?.hasAttribute('data-hidden')).toBe(true);
  expect(part(group, 'group')?.getAttribute('aria-labelledby')).toBe('label');

  WarButtonGroup.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const bare = new WarButtonGroup();
  bare.append(button('X'));
  document.body.append(bare);
  await bare.updateComplete;
  expect(warn).toHaveBeenCalled();
  expect(part(bare, 'label')).toBeNull();
  expect(part(bare, 'group')?.hasAttribute('aria-labelledby')).toBe(false);
  expect(part(bare, 'caption')?.hasAttribute('hidden')).toBe(true);

  const named = new WarButtonGroup();
  named.setAttribute('aria-label', 'Direct');
  document.body.append(named);
  await named.updateComplete;
  expect(part(named, 'group')?.getAttribute('aria-label')).toBe('Direct');
});

test('BUTTO-A01-F10 long labels are rendered as text and never as markup', async () => {
  const text = '<img src=x onerror=alert(1)> ' + 'long '.repeat(80);
  const group = await make({ label: text });
  expect(part(group, 'label')?.textContent).toBe(text);
  expect(group.shadowRoot!.querySelector('img')).toBeNull();
});

test('BUTTO-A01-F11 sticky reflects, the offset is clamped and invalid values are ignored', async () => {
  const group = await make({ sticky: '', 'sticky-offset': '16' });
  expect(group.sticky).toBe('top');
  expect(group.style.getPropertyValue('--war-button-group-offset')).toBe('16px');
  group.sticky = 'bottom';
  group.stickyOffset = -5;
  await group.updateComplete;
  expect(group.getAttribute('sticky')).toBe('bottom');
  expect(group.style.getPropertyValue('--war-button-group-offset')).toBe('0px');
  group.stickyOffset = Number.NaN;
  await group.updateComplete;
  expect(group.stickyOffset).toBe(0);
  group.sticky = 'left' as never;
  await group.updateComplete;
  expect(group.sticky).toBe('none');
});

test('BUTTO-A01-F11 floating reflects and keeps the group role', async () => {
  const group = await make({ floating: '', sticky: 'bottom' });
  expect(group.hasAttribute('floating')).toBe(true);
  expect(part(group, 'group')?.getAttribute('role')).toBe('group');
});

async function withMenu(attrs: Record<string, string> = {}) {
  const group = await make(attrs, ['Save']);
  const items = ['Save as', 'Export'].map((text) => {
    const item = document.createElement('button');
    item.slot = 'menu';
    item.setAttribute('role', 'menuitem');
    item.textContent = text;
    return item;
  });
  group.append(...items);
  group.shadowRoot!.querySelector('slot[name="menu"]')!.dispatchEvent(new Event('slotchange'));
  await group.updateComplete;
  return { group, items };
}

const toggle = (group: WarButtonGroup): HTMLButtonElement =>
  group.shadowRoot!.querySelector<HTMLButtonElement>('.trigger[data-kind="menu"]')!;

test('BUTTO-A01-F12 the dropdown segment shows only with menu content and is a labelled menu button', async () => {
  const empty = await make();
  expect(empty.shadowRoot!.querySelector('.trigger[data-kind="menu"]')).toBeNull();
  const { group } = await withMenu({ 'menu-label': 'Save options' });
  const button = toggle(group);
  expect(button.getAttribute('aria-label')).toBe('Save options');
  expect(button.getAttribute('aria-haspopup')).toBe('menu');
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(button.getAttribute('data-position')).toBe('last');
  expect(pos(kids(group)[0]!)).toBe('first');
});

test('BUTTO-A01-F12 the default label is localized and the toggle opens the slotted menu', async () => {
  const { group, items } = await withMenu();
  expect(toggle(group).getAttribute('aria-label')).toBe('More actions');
  const opened = vi.fn();
  group.addEventListener('war-menu-toggle', (e) => {
    opened((e as CustomEvent<unknown>).detail);
  });
  toggle(group).click();
  await group.updateComplete;
  expect(opened).toHaveBeenCalledWith({ open: true, source: 'menu' });
  expect(toggle(group).getAttribute('aria-expanded')).toBe('true');
  expect(part(group, 'panel')).not.toBeNull();
  expect(group.shadowRoot!.querySelector<HTMLElement>('#panel-menu')!.hidden).toBe(false);
  expect(toggle(group).getAttribute('aria-controls')).toBe('panel-menu');
  expect(items[0]).toBeDefined();
  toggle(group).click();
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
});

test('BUTTO-A01-F12 keyboard: ArrowDown opens and focuses the first item, arrows cycle, Escape returns focus', async () => {
  const { group, items } = await withMenu();
  document.body.append(...[]);
  toggle(group).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
  await group.updateComplete;
  expect(group.openedMenu).toBe('menu');
  expect(document.activeElement).toBe(items[0]);
  items[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
  expect(document.activeElement).toBe(items[1]);
  items[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
  expect(document.activeElement).toBe(items[0]);
  items[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
  expect(group.shadowRoot!.activeElement).toBe(toggle(group));
});

test('BUTTO-A01-F12 ArrowUp opens on the last item and Tab closes the menu', async () => {
  const { group, items } = await withMenu();
  toggle(group).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }));
  await group.updateComplete;
  expect(document.activeElement).toBe(items[1]);
  items[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true }));
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
});

test('BUTTO-A01-F12 removing the menu content closes and removes the segment; a canceled toggle stays closed', async () => {
  const { group, items } = await withMenu();
  group.addEventListener('war-menu-toggle', (e) => e.preventDefault(), { once: true });
  toggle(group).click();
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
  group.showMenu('menu');
  await group.updateComplete;
  expect(group.openedMenu).toBe('menu');
  items.forEach((item) => item.remove());
  group.shadowRoot!.querySelector('slot[name="menu"]')!.dispatchEvent(new Event('slotchange'));
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
  expect(group.shadowRoot!.querySelector('.trigger[data-kind="menu"]')).toBeNull();
  expect(pos(kids(group)[0]!)).toBe('only');
});

test('BUTTO-A01-F12 showMenu is refused without content and focus leaving the group closes the menu', async () => {
  const empty = await make();
  expect(empty.showMenu('menu')).toBe(false);
  const { group } = await withMenu();
  group.showMenu('menu');
  await group.updateComplete;
  const outside = document.createElement('input');
  document.body.append(outside);
  group.shadowRoot!.querySelector('.wrap')!.dispatchEvent(
    new FocusEvent('focusout', { relatedTarget: outside, bubbles: true }),
  );
  await group.updateComplete;
  expect(group.openedMenu).toBeNull();
});

test('BUTTO-A01-F12 flips the panel when it would leave the viewport', async () => {
  const { group } = await withMenu();
  const panel = group.shadowRoot!.querySelector<HTMLElement>('#panel-menu')!;
  vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
    height: 100, bottom: window.innerHeight + 50, top: 0, left: -10, right: 50,
  } as DOMRect);
  vi.spyOn(toggle(group), 'getBoundingClientRect').mockReturnValue({ top: 300 } as DOMRect);
  group.showMenu('menu');
  await group.updateComplete;
  expect(panel.hasAttribute('data-flip-block')).toBe(true);
  expect(panel.hasAttribute('data-flip-inline')).toBe(true);
});

test('BUTTO-A01-F12 the separator also precedes the dropdown segment', async () => {
  const { group } = await withMenu({ separator: 'all' });
  expect(toggle(group).hasAttribute('data-separator')).toBe(true);
});

test('BUTTO-A01-F01 the group clean-up removes document listeners on disconnect', async () => {
  const removed = vi.spyOn(document, 'removeEventListener');
  const { group } = await withMenu();
  group.showMenu('menu');
  await group.updateComplete;
  group.remove();
  expect(removed).toHaveBeenCalledWith('pointerdown', expect.any(Function), true);
});
