import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

type Action = NonNullable<WarCard['primaryAction']>;

async function add(
  attrs: Record<string, string> = {},
  setup: (el: WarCard) => void = () => undefined,
  inner = '',
): Promise<WarCard> {
  const el = new WarCard();
  el.setAttribute('heading', 'Product');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
interface Detail {
  id: string;
  parent: string;
  source: string;
  pressed: boolean;
  status: string;
  open: boolean;
  until: (task: Promise<unknown>) => void;
}
const det = (e: Event): Detail => (e as CustomEvent<Detail>).detail;
const root = (el: WarCard): ShadowRoot => el.shadowRoot!;
const one = (el: WarCard, selector: string): HTMLElement | null =>
  root(el).querySelector(selector);
const all = (el: WarCard, selector: string): HTMLElement[] => [
  ...root(el).querySelectorAll<HTMLElement>(selector),
];
const action = (el: WarCard, id: string): HTMLElement =>
  one(el, `[data-action="${id}"]`)!;
const css = (): string =>
  (WarCard.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const buy: Action = { id: 'buy', label: 'Buy now' };
const wish: Action = { id: 'wish', label: 'Add to wishlist' };
const press = async (
  el: WarCard,
  target: Element,
  k: string,
  init: KeyboardEventInit = {},
) => {
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  target.dispatchEvent(event);
  await el.updateComplete;
  return event;
};
const click = async (el: WarCard, target: HTMLElement): Promise<void> => {
  target.click();
  await el.updateComplete;
};
const names = (el: WarCard): string[] =>
  all(
    el,
    '[part~="action-group"] > [data-action], [part~="action-group"] [data-action]:not([data-action$=":menu"])',
  ).map((n) => n.getAttribute('data-action')!);

test('CARD-A05-F01: primary action receives stronger visual weight', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = [wish];
  });
  expect(action(el, 'buy').getAttribute('part')).toContain('action-primary');
  expect(action(el, 'wish').getAttribute('part')).toContain('action-secondary');
  expect(action(el, 'wish').getAttribute('part')).not.toContain(
    'action-primary',
  );
  expect(css()).toMatch(/\[part~='action-primary'\]\s*\{[^}]*font-weight/);
  expect(css()).toMatch(
    /\[part~='action-primary'\]\s*\{[^}]*background: var\(--war-color-primary\)/,
  );
});

test('CARD-A05-F01: actions are ordered primary first', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [wish];
    c.primaryAction = buy;
  });
  expect(names(el)).toEqual(['buy', 'wish']);
  expect(one(el, '[part~="action-group"]')!.getAttribute('role')).toBe('group');
  expect(one(el, '[part~="action-group"]')!.getAttribute('aria-label')).toBe(
    'Actions for Product',
  );
});

test('CARD-A05-F01: both are keyboard activatable', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = [wish];
  });
  const seen: string[] = [];
  el.addEventListener('war-action', (e) => seen.push(det(e).id));
  expect(action(el, 'buy').tagName).toBe('BUTTON');
  expect((action(el, 'buy') as HTMLButtonElement).tabIndex).toBe(0);
  await click(el, action(el, 'buy'));
  await click(el, action(el, 'wish'));
  expect(seen).toEqual(['buy', 'wish']);
});

test('CARD-A05-F01: only one kind of action and a slot keep the card without a role', async () => {
  const only = await add({}, (c) => {
    c.secondaryActions = [wish];
  });
  expect(names(only)).toEqual(['wish']);
  expect(only.hasAttribute('role')).toBe(false);
  const primary = await add({ interactive: '' }, (c) => {
    c.primaryAction = buy;
  });
  expect(names(primary)).toEqual(['buy']);
  // A focusable card with actions is a named group on the focusable host, never a button.
  expect(primary.getAttribute('role')).toBe('group');
});

test('CARD-A05-F01: activating an action never activates the card', async () => {
  const el = await add({ selectable: '', interactive: '' }, (c) => {
    c.primaryAction = buy;
  });
  const activate = vi.fn();
  el.addEventListener('war-activate', activate);
  await click(el, action(el, 'buy'));
  const enter = await press(el, action(el, 'buy'), 'Enter');
  expect(activate).not.toHaveBeenCalled();
  expect(enter.defaultPrevented).toBe(false);
  expect(el.selected).toBe(false);
});

test('CARD-A05-F02: icon buttons have an accessible name and no visible label', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      { id: 'fav', label: 'Favourite', icon: '♥', iconOnly: true },
    ];
  });
  const button = action(el, 'fav');
  expect(button.getAttribute('aria-label')).toBe('Favourite');
  expect(button.querySelector('[part~="action-label"]')).toBeNull();
  expect(
    button.querySelector('[part~="action-icon"]')!.getAttribute('aria-hidden'),
  ).toBe('true');
});

test('CARD-A05-F02: icon buttons meet the minimum touch target', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      { id: 'fav', label: 'Favourite', icon: '♥', iconOnly: true },
    ];
  });
  expect(action(el, 'fav').getAttribute('part')).toContain('action-icon-only');
  expect(css()).toMatch(
    /\[part~='action-icon-only'\]\s*\{[^}]*min-width: var\(--war-card-action-min-size, 2\.75rem\)/,
  );
});

test('CARD-A05-F02: a tooltip is rendered for hover and focus and described', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      {
        id: 'share',
        label: 'Share',
        icon: '↗',
        iconOnly: true,
        tooltip: 'Share this product',
      },
      { id: 'fav', label: 'Favourite', icon: '♥', iconOnly: true },
    ];
  });
  const tip = one(el, '[role="tooltip"]')!;
  expect(tip.textContent).toBe('Share this product');
  expect(action(el, 'share').getAttribute('aria-describedby')).toBe(tip.id);
  expect(all(el, '[role="tooltip"]')).toHaveLength(1);
  expect(css()).toContain(".tip:focus-within [part~='tooltip']");
  expect(css()).toContain(".tip:hover [part~='tooltip']");
});

test('CARD-A05-F02: icon buttons combine with text buttons and wrap', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = [
      { id: 'a', label: 'A', icon: '1', iconOnly: true },
      { id: 'b', label: 'B', icon: '2', iconOnly: true },
    ];
  });
  expect(names(el)).toEqual(['buy', 'a', 'b']);
  expect(css()).toMatch(/\.action-group\s*\{[^}]*flex-wrap: wrap/);
});

const five = (): Action[] =>
  [1, 2, 3, 4].map((n) => ({ id: `s${n}`, label: `Secondary ${n}` }));

test('CARD-A05-F03: actions beyond maxVisibleActions move into an overflow menu', async () => {
  const el = await add({ 'max-visible-actions': '2' }, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = five();
  });
  expect(names(el)).toEqual(['buy', 's1']);
  await click(el, one(el, '[part~="action-more"]')!);
  const items = all(el, '[part~="action-menu-item"]');
  expect(items.map((i) => i.textContent.trim())).toEqual([
    'Secondary 2',
    'Secondary 3',
    'Secondary 4',
  ]);
});

test('CARD-A05-F03: the overflow menu is keyboard accessible', async () => {
  const el = await add({ 'max-visible-actions': '1' }, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = five();
  });
  const more = one(el, '[part~="action-more"]')!;
  await press(el, more, 'ArrowDown');
  expect(more.getAttribute('aria-expanded')).toBe('true');
  await el.updateComplete;
  const items = all(el, '[part~="action-menu-item"]');
  expect(root(el).activeElement).toBe(items[0]);
  await press(el, items[0]!, 'ArrowDown');
  expect(root(el).activeElement).toBe(items[1]);
  await press(el, items[1]!, 'End');
  expect(root(el).activeElement).toBe(items[3]);
  await press(el, items[3]!, 'Escape');
  expect(one(el, '[part~="action-menu"]')).toBeNull();
  expect(root(el).activeElement).toBe(more);
});

test('CARD-A05-F03: choosing an overflow item runs it and the primary never overflows', async () => {
  const el = await add({ 'max-visible-actions': '1' }, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = five();
  });
  expect(names(el)).toEqual(['buy']);
  const seen: Array<{ id: string; source: string }> = [];
  el.addEventListener('war-action', (e) => seen.push(det(e)));
  await click(el, one(el, '[part~="action-more"]')!);
  await click(el, all(el, '[part~="action-menu-item"]')[1]!);
  expect(seen).toMatchObject([{ id: 's2', source: 'menu' }]);
  expect(one(el, '[part~="action-menu"]')).toBeNull();
});

test('CARD-A05-F03: the overflow control announces how many actions it holds', async () => {
  const el = await add({ 'max-visible-actions': '3' }, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = five();
  });
  expect(one(el, '[part~="action-more"]')!.getAttribute('aria-label')).toBe(
    'More actions, 2 more',
  );
  const fits = await add({ 'max-visible-actions': '9' }, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = five();
  });
  expect(one(fits, '[part~="action-more"]')).toBeNull();
});

test('CARD-A05-F03: an open overflow menu is cleaned up when the card is removed', async () => {
  const el = await add({ 'max-visible-actions': '1' }, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = five();
  });
  await click(el, one(el, '[part~="action-more"]')!);
  el.remove();
  const closed = vi.fn();
  document.body.addEventListener('war-action-menu-change', closed);
  document.dispatchEvent(new Event('pointerdown'));
  expect(closed).not.toHaveBeenCalled();
});

const del: Action = { id: 'del', label: 'Delete', destructive: true };

test('CARD-A05-F04: destructive actions ask for confirmation when configured', async () => {
  const el = await add({ 'confirm-destructive': '' }, (c) => {
    c.secondaryActions = [del];
  });
  const run = vi.fn();
  el.addEventListener('war-action', run);
  await click(el, action(el, 'del'));
  expect(run).not.toHaveBeenCalled();
  const prompt = one(el, '[part~="confirm"]')!;
  expect(prompt.getAttribute('role')).toBe('alertdialog');
  expect(prompt.textContent).toContain('Delete: are you sure?');
  const plain = await add({}, (c) => {
    c.secondaryActions = [del];
  });
  const runPlain = vi.fn();
  plain.addEventListener('war-action', runPlain);
  await click(plain, action(plain, 'del'));
  expect(runPlain).toHaveBeenCalledTimes(1);
});

test('CARD-A05-F04: confirming proceeds and cancelling aborts', async () => {
  const el = await add({ 'confirm-destructive': '' }, (c) => {
    c.secondaryActions = [del];
  });
  const run = vi.fn();
  el.addEventListener('war-action', run);
  await click(el, action(el, 'del'));
  await click(el, one(el, '[part~="confirm-cancel"]')!);
  expect(run).not.toHaveBeenCalled();
  expect(one(el, '[part~="confirm"]')).toBeNull();
  await click(el, action(el, 'del'));
  await click(el, one(el, '[part~="confirm-accept"]')!);
  expect(run).toHaveBeenCalledTimes(1);
  expect(det(run.mock.calls[0]![0] as Event)).toMatchObject({
    id: 'del',
    source: 'pointer',
  });
});

test('CARD-A05-F04: the confirmation takes focus, traps Tab and is dismissible with Escape', async () => {
  const el = await add({ 'confirm-destructive': '' }, (c) => {
    c.secondaryActions = [del];
  });
  await click(el, action(el, 'del'));
  await el.updateComplete;
  const cancel = one(el, '[part~="confirm-cancel"]')!;
  const accept = one(el, '[part~="confirm-accept"]')!;
  expect(root(el).activeElement).toBe(cancel);
  accept.focus();
  const tab = await press(el, accept, 'Tab');
  expect(tab.defaultPrevented).toBe(true);
  expect(root(el).activeElement).toBe(cancel);
  const back = await press(el, cancel, 'Tab', { shiftKey: true });
  expect(back.defaultPrevented).toBe(true);
  expect(root(el).activeElement).toBe(accept);
  await press(el, accept, 'Escape');
  await el.updateComplete;
  expect(one(el, '[part~="confirm"]')).toBeNull();
  expect(root(el).activeElement).toBe(action(el, 'del'));
});

test('CARD-A05-F04: an unanswered confirmation times out', async () => {
  vi.useFakeTimers();
  const el = await add(
    { 'confirm-destructive': '', 'confirm-timeout': '2000' },
    (c) => {
      c.secondaryActions = [del];
    },
  );
  await click(el, action(el, 'del'));
  expect(one(el, '[part~="confirm"]')).not.toBeNull();
  vi.advanceTimersByTime(2000);
  await el.updateComplete;
  expect(one(el, '[part~="confirm"]')).toBeNull();
});

test('CARD-A05-F04: a destructive link confirms before it navigates', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      {
        id: 'gone',
        label: 'Remove',
        destructive: true,
        confirm: true,
        actionType: 'link',
        href: 'https://example.com/remove',
      },
    ];
  });
  const navigate = vi.fn();
  (el as unknown as { navigate: typeof navigate }).navigate = navigate;
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  action(el, 'gone').dispatchEvent(event);
  await el.updateComplete;
  expect(event.defaultPrevented).toBe(true);
  expect(navigate).not.toHaveBeenCalled();
  await click(el, one(el, '[part~="confirm-accept"]')!);
  expect(navigate).toHaveBeenCalledWith('https://example.com/remove', false);
});

test('CARD-A05-F05: loading shows a spinner and ignores activation', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = { id: 'save', label: 'Save' };
    c.actionLoading = ['save'];
  });
  const button = action(el, 'save');
  expect(button.querySelector('[part~="action-spinner"]')).not.toBeNull();
  expect(button.getAttribute('aria-busy')).toBe('true');
  expect(button.getAttribute('aria-disabled')).toBe('true');
  const run = vi.fn();
  el.addEventListener('war-action', run);
  await click(el, button);
  expect(run).not.toHaveBeenCalled();
});

test('CARD-A05-F05: disabled prevents activation and is distinct', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = { id: 'save', label: 'Save' };
    c.actionDisabled = ['save'];
  });
  const button = action(el, 'save') as HTMLButtonElement;
  expect(button.disabled).toBe(true);
  expect(css()).toMatch(/\[part~='action'\]:disabled[^{]*\{[^}]*opacity: 0\.5/);
  const run = vi.fn();
  el.addEventListener('war-action', run);
  button.click();
  expect(run).not.toHaveBeenCalled();
});

test('CARD-A05-F05: loading is controlled externally per action and ends', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = { id: 'save', label: 'Save' };
    c.secondaryActions = [wish];
    c.actionLoading = ['save', 'wish'];
  });
  expect(all(el, '[part~="action-spinner"]')).toHaveLength(2);
  el.actionLoading = ['wish'];
  await el.updateComplete;
  expect(
    action(el, 'save').querySelector('[part~="action-spinner"]'),
  ).toBeNull();
  expect(
    action(el, 'wish').querySelector('[part~="action-spinner"]'),
  ).not.toBeNull();
});

test('CARD-A05-F05: until() keeps an action loading until the task settles, also for icon buttons', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      { id: 'fav', label: 'Favourite', icon: '♥', iconOnly: true },
    ];
  });
  let finish!: () => void;
  el.addEventListener('war-action', (e) => {
    det(e).until(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
  });
  await click(el, action(el, 'fav'));
  expect(
    action(el, 'fav').querySelector('[part~="action-spinner"]'),
  ).not.toBeNull();
  expect(action(el, 'fav').querySelector('[part~="action-icon"]')).toBeNull();
  finish();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  expect(
    action(el, 'fav').querySelector('[part~="action-spinner"]'),
  ).toBeNull();
});

test('CARD-A05-F06: a toggle reflects its pressed state', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      { id: 'mute', label: 'Mute', actionType: 'toggle', pressed: true },
    ];
  });
  expect(action(el, 'mute').getAttribute('aria-pressed')).toBe('true');
  expect(css()).toContain("[part~='action-toggle'][aria-pressed='true']");
});

test('CARD-A05-F06: activation fires a change event with the new value', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      { id: 'mail', label: 'Email alerts', actionType: 'switch' },
    ];
  });
  const seen: boolean[] = [];
  el.addEventListener('war-action-toggle', (e) => seen.push(det(e).pressed));
  const button = action(el, 'mail');
  expect(button.getAttribute('role')).toBe('switch');
  expect(button.getAttribute('aria-checked')).toBe('false');
  await click(el, button);
  expect(button.getAttribute('aria-checked')).toBe('true');
  await click(el, button);
  await click(el, button);
  expect(seen).toEqual([true, false, true]);
});

test('CARD-A05-F06: a cancelled toggle keeps its state and a toggle is a native button', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [{ id: 'mute', label: 'Mute', actionType: 'toggle' }];
  });
  el.addEventListener('war-action-toggle', (e) => e.preventDefault());
  await click(el, action(el, 'mute'));
  expect(action(el, 'mute').getAttribute('aria-pressed')).toBe('false');
  expect(action(el, 'mute').tagName).toBe('BUTTON');
  expect(action(el, 'mute').textContent).toContain('Mute');
});

test('CARD-A05-F06: a toggle inside a selectable card does not select it', async () => {
  const el = await add({ selectable: '' }, (c) => {
    c.secondaryActions = [{ id: 'mute', label: 'Mute', actionType: 'toggle' }];
  });
  await click(el, action(el, 'mute'));
  expect(el.selected).toBe(false);
});

test('CARD-A05-F07: link actions use an anchor with the right href', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      {
        id: 'docs',
        label: 'Learn more',
        actionType: 'link',
        href: 'https://example.com/docs',
        target: '_blank',
      },
    ];
  });
  const link = action(el, 'docs') as HTMLAnchorElement;
  expect(link.tagName).toBe('A');
  expect(link.getAttribute('href')).toBe('https://example.com/docs');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  expect(link.textContent).toContain('(opens in a new tab)');
});

test('CARD-A05-F07: link actions are visually distinct and unsafe URLs are inert', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [
      {
        id: 'docs',
        label: 'Docs',
        actionType: 'link',
        href: 'https://example.com',
      },
      {
        id: 'bad',
        label: 'Bad',
        actionType: 'link',
        href: 'javascript:alert(1)',
      },
    ];
  });
  expect(action(el, 'docs').getAttribute('part')).toContain('action-link');
  expect(css()).toMatch(
    /\[part~='action-link'\]\s*\{[^}]*text-decoration: underline/,
  );
  const bad = action(el, 'bad');
  expect(bad.hasAttribute('href')).toBe(false);
  expect(bad.getAttribute('aria-disabled')).toBe('true');
});

test('CARD-A05-F07: buttons and links share the group and keep their roles', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = buy;
    c.secondaryActions = [
      { id: 'docs', label: 'Docs', actionType: 'link', href: '/docs' },
    ];
  });
  expect(names(el)).toEqual(['buy', 'docs']);
  expect(action(el, 'buy').tagName).toBe('BUTTON');
  expect(action(el, 'docs').tagName).toBe('A');
  const run = vi.fn((e: Event) => e.preventDefault());
  el.addEventListener('war-action', run);
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  action(el, 'docs').dispatchEvent(event);
  expect(run).toHaveBeenCalledTimes(1);
  expect(event.defaultPrevented).toBe(true);
});

test('CARD-A05-F08: actions align start, centre or end through the shared actions-align', async () => {
  const start = await add({ 'actions-align': 'start' }, (c) => {
    c.primaryAction = buy;
  });
  expect(one(start, '[part~="base"]')!.getAttribute('style')).toContain(
    '--_ja-actions:flex-start',
  );
  const center = await add({ 'actions-align': 'center' }, (c) => {
    c.primaryAction = buy;
  });
  expect(one(center, '[part~="base"]')!.getAttribute('style')).toContain(
    '--_ja-actions:center',
  );
  expect(css()).toMatch(
    /\.action-group\s*\{[^}]*justify-content: var\(--_ja-actions, flex-end\)/,
  );
});

test('CARD-A05-F08: a single action can be made full-width', async () => {
  const el = await add({ 'full-width-action': '' }, (c) => {
    c.primaryAction = buy;
  });
  expect(one(el, '[part~="action-group"]')!.hasAttribute('data-full')).toBe(
    true,
  );
  expect(css()).toMatch(
    /\.action-group\[data-full\] \[part~='action'\]\s*\{[^}]*flex: 1 1 100%/,
  );
});

test('CARD-A05-F08: full-width is ignored with several actions and alignment keeps focus order', async () => {
  const el = await add(
    { 'full-width-action': '', 'actions-align': 'end' },
    (c) => {
      c.primaryAction = buy;
      c.secondaryActions = [wish];
    },
  );
  expect(one(el, '[part~="action-group"]')!.hasAttribute('data-full')).toBe(
    false,
  );
  expect(names(el)).toEqual(['buy', 'wish']);
  expect(css()).not.toMatch(
    /\.action-group[^{]*\{[^}]*(?:order:|row-reverse|margin-left|margin-right)/,
  );
});

test('CARD-A05-F08: alignment uses logical values so it follows the writing direction', async () => {
  const el = await add({ 'actions-align': 'end', dir: 'rtl' }, (c) => {
    c.primaryAction = buy;
  });
  expect(one(el, '[part~="base"]')!.getAttribute('style')).toContain(
    '--_ja-actions:flex-end',
  );
  expect(css()).not.toMatch(/\.action-group\s*\{[^}]*(?:left|right)/);
});

test('CARD-A05-F09: shortcuts run the action while the card has focus', async () => {
  const el = await add({}, (c) => {
    c.secondaryActions = [{ id: 'edit', label: 'Edit', shortcut: 'e' }];
  });
  const seen: string[] = [];
  el.addEventListener('war-action', (e) => seen.push(det(e).source));
  const event = await press(el, action(el, 'edit'), 'e');
  expect(seen).toEqual(['shortcut']);
  expect(event.defaultPrevented).toBe(true);
  await press(el, action(el, 'edit'), 'x');
  expect(seen).toHaveLength(1);
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'e', bubbles: true }),
  );
  expect(seen).toHaveLength(1);
});

test('CARD-A05-F09: the shortcut is shown as a hint and exposed to assistive technology', async () => {
  const el = await add({ 'shortcut-hints': '' }, (c) => {
    c.secondaryActions = [{ id: 'save', label: 'Save', shortcut: 'Mod+S' }];
  });
  expect(one(el, '[part~="action-shortcut"]')!.textContent).toBe('Ctrl+S');
  expect(action(el, 'save').getAttribute('aria-keyshortcuts')).toBe(
    'Control+S',
  );
  expect(action(el, 'save').textContent.replace(/\s+/g, ' ').trim()).toBe(
    'SaveCtrl+S',
  );
  const hidden = await add({}, (c) => {
    c.secondaryActions = [{ id: 'save', label: 'Save', shortcut: 'Mod+S' }];
  });
  expect(one(hidden, '[part~="action-shortcut"]')).toBeNull();
});

test('CARD-A05-F09: conflicts go to the first action, reserved keys and inputs are ignored', async () => {
  const el = await add(
    {},
    (c) => {
      c.primaryAction = { id: 'one', label: 'One', shortcut: 'k' };
      c.secondaryActions = [
        { id: 'two', label: 'Two', shortcut: 'k' },
        { id: 'tab', label: 'Tab', shortcut: 'Ctrl+T' },
      ];
      c.actionShortcut = { two: 'j' };
    },
    '<input slot="body" />',
  );
  const seen: string[] = [];
  el.addEventListener('war-action', (e) => seen.push(det(e).id));
  await press(el, action(el, 'one'), 'k');
  await press(el, action(el, 'one'), 'j');
  await press(el, action(el, 'one'), 't', { ctrlKey: true });
  expect(seen).toEqual(['one', 'two']);
  const input = el.querySelector('input')!;
  await press(el, input, 'k');
  expect(seen).toEqual(['one', 'two']);
  await press(el, input, 'k', { altKey: true });
  expect(seen).toEqual(['one', 'two']);
});

test('CARD-A05-F10: the main part of a split button fires the main action', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = {
      id: 'save',
      label: 'Save',
      items: [
        { id: 'draft', label: 'Save as draft' },
        { id: 'publish', label: 'Save and publish' },
      ],
    };
  });
  const seen: string[] = [];
  el.addEventListener('war-action', (e) => seen.push(det(e).id));
  await click(el, action(el, 'save'));
  expect(seen).toEqual(['save']);
  expect(one(el, '[part~="action-menu"]')).toBeNull();
});

test('CARD-A05-F10: the chevron opens a menu of alternatives that run independently', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = {
      id: 'save',
      label: 'Save',
      items: [
        { id: 'draft', label: 'Save as draft' },
        { id: 'publish', label: 'Save and publish' },
      ],
    };
  });
  const seen: Array<{ id: string; parent: string }> = [];
  el.addEventListener('war-action', (e) => seen.push(det(e)));
  const chevron = action(el, 'save:menu');
  expect(chevron.getAttribute('aria-haspopup')).toBe('menu');
  expect(chevron.getAttribute('aria-label')).toBe('More options for Save');
  await click(el, chevron);
  expect(one(el, '[part~="action-menu"]')!.getAttribute('aria-label')).toBe(
    'Save',
  );
  await click(el, all(el, '[part~="action-menu-item"]')[1]!);
  expect(seen).toMatchObject([{ id: 'publish', parent: 'save' }]);
  expect(root(el).activeElement).toBe(chevron);
});

test('CARD-A05-F10: both parts are keyboard operable and an empty menu is not a split', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = {
      id: 'save',
      label: 'Save',
      items: [{ id: 'draft', label: 'Draft' }],
    };
    c.secondaryActions = [{ id: 'plain', label: 'Plain', items: [] }];
  });
  expect(action(el, 'save').tagName).toBe('BUTTON');
  await press(el, action(el, 'save:menu'), 'ArrowDown');
  await el.updateComplete;
  expect(root(el).activeElement).toBe(all(el, '[part~="action-menu-item"]')[0]);
  expect(one(el, '[data-action="plain:menu"]')).toBeNull();
});

test('CARD-A05-F11: busy disables every action control', async () => {
  const el = await add(
    { busy: '' },
    (c) => {
      c.primaryAction = buy;
      c.secondaryActions = [
        wish,
        { id: 'docs', label: 'Docs', actionType: 'link', href: '/d' },
      ];
    },
    '<button slot="actions" id="slotted">Slotted</button>',
  );
  const run = vi.fn();
  el.addEventListener('war-action', run);
  for (const id of ['buy', 'wish']) {
    expect(action(el, id).getAttribute('aria-disabled')).toBe('true');
    await click(el, action(el, id));
  }
  expect(action(el, 'docs').hasAttribute('href')).toBe(false);
  expect(run).not.toHaveBeenCalled();
  expect(one(el, '.slotted')!.hasAttribute('inert')).toBe(true);
});

test('CARD-A05-F11: busy is visually indicated and exposed with aria-busy', async () => {
  const el = await add({ busy: '' }, (c) => {
    c.primaryAction = buy;
  });
  const group = one(el, '[part~="action-group"]')!;
  expect(group.getAttribute('aria-busy')).toBe('true');
  expect(group.hasAttribute('data-busy')).toBe(true);
  expect(one(el, '[part~="base"]')!.hasAttribute('data-busy')).toBe(true);
  expect(css()).toContain('.action-group[data-busy]');
  el.busy = false;
  await el.updateComplete;
  expect(group.hasAttribute('aria-busy')).toBe(false);
  expect(
    (action(el, 'buy') as HTMLButtonElement).hasAttribute('aria-disabled'),
  ).toBe(false);
});

test('CARD-A05-F11: busy combines with loading, actions-disabled and empty cards', async () => {
  const el = await add({ busy: '' }, (c) => {
    c.primaryAction = buy;
    c.actionLoading = ['buy'];
  });
  expect(
    action(el, 'buy').querySelector('[part~="action-spinner"]'),
  ).not.toBeNull();
  el.busy = false;
  await el.updateComplete;
  expect(action(el, 'buy').getAttribute('aria-disabled')).toBe('true');
  el.actionLoading = [];
  el.actionsDisabled = true;
  await el.updateComplete;
  expect((action(el, 'buy') as HTMLButtonElement).disabled).toBe(true);
  const none = await add({ busy: '' });
  expect(one(none, '[part~="action-group"]')).toBeNull();
  expect(one(none, '[part~="base"]')!.getAttribute('aria-busy')).toBe('false');
});

test('CARD-A05-F12: an action result updates the card in place and is announced', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = buy;
  });
  const changes: string[] = [];
  el.addEventListener('war-action-result-change', (e) =>
    changes.push(det(e).status),
  );
  el.actionResult = { status: 'success', message: 'Added to cart' };
  await el.updateComplete;
  const result = one(el, '[part~="result"]')!;
  expect(result.textContent).toContain('Added to cart');
  expect(result.getAttribute('data-status')).toBe('success');
  expect(one(el, '[part~="base"]')!.getAttribute('data-result')).toBe(
    'success',
  );
  expect(one(el, 'span.sr-only[role="status"]')!.textContent).toBe(
    'Added to cart',
  );
  expect(changes).toEqual(['success']);
});

test('CARD-A05-F12: a temporary result reverts and a permanent one stays', async () => {
  vi.useFakeTimers();
  const el = await add({}, (c) => {
    c.primaryAction = buy;
  });
  const changes: string[] = [];
  el.addEventListener('war-action-result-change', (e) =>
    changes.push(det(e).status),
  );
  el.actionResult = { status: 'success', message: 'Added', duration: 1500 };
  await el.updateComplete;
  vi.advanceTimersByTime(1500);
  await el.updateComplete;
  expect(one(el, '[part~="result"]')).toBeNull();
  expect(el.actionResult).toBeUndefined();
  el.actionResult = { status: 'error', message: 'Failed' };
  await el.updateComplete;
  vi.advanceTimersByTime(60000);
  await el.updateComplete;
  expect(one(el, '[part~="result"]')!.getAttribute('data-status')).toBe(
    'error',
  );
  expect(changes).toEqual(['success', 'none', 'error']);
});

test('CARD-A05-F12: completing an action shows its message and the card stays interactive unless locked', async () => {
  const el = await add({}, (c) => {
    c.primaryAction = {
      id: 'cart',
      label: 'Add to cart',
      successMessage: 'Added',
      errorMessage: 'Could not add',
    };
  });
  let fail = false;
  el.addEventListener('war-action', (e) => {
    det(e).until(fail ? Promise.reject(new Error('x')) : Promise.resolve());
  });
  await click(el, action(el, 'cart'));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  expect(one(el, '[part~="result"]')!.textContent).toContain('Added');
  expect((action(el, 'cart') as HTMLButtonElement).disabled).toBe(false);
  fail = true;
  await click(el, action(el, 'cart'));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  expect(one(el, '[part~="result"]')!.getAttribute('data-status')).toBe(
    'error',
  );
  el.actionResult = { status: 'success', message: 'Done', locked: true };
  await el.updateComplete;
  expect((action(el, 'cart') as HTMLButtonElement).disabled).toBe(true);
});
