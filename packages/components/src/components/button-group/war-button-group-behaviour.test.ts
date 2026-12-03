import { afterEach, expect, test, vi } from 'vitest';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarButtonGroup } from './war-button-group.js';

type Item = string | [string, Record<string, string>];

function button(text: string, attrs: Record<string, string> = {}): WarButton {
  const el = document.createElement('war-button') as WarButton;
  el.textContent = text;
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  return el;
}

async function settle(group: WarButtonGroup): Promise<void> {
  await group.updateComplete;
  for (const child of kids(group)) await child.updateComplete;
  await group.updateComplete;
}

async function make(
  attrs: Record<string, string> = {},
  items: Item[] = ['Bold', 'Italic', 'Underline'],
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Format');
  for (const [name, value] of Object.entries(attrs))
    group.setAttribute(name, value);
  for (const item of items) {
    group.append(Array.isArray(item) ? button(item[0], item[1]) : button(item));
  }
  document.body.append(group);
  await settle(group);
  return group;
}

const kids = (group: WarButtonGroup): WarButton[] => [
  ...group.querySelectorAll<WarButton>(':scope > war-button'),
];
const part = (group: WarButtonGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;
const base = (el: WarButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;

async function press(group: WarButtonGroup, index: number): Promise<void> {
  kids(group)[index]!.click();
  await settle(group);
}

type Recorded = CustomEvent<Record<string, unknown>>;
function record(group: WarButtonGroup, name: string): Recorded[] {
  const list: Recorded[] = [];
  group.addEventListener(`war-${name}`, (event) =>
    list.push(event as Recorded),
  );
  return list;
}
const fire = (
  target: Element,
  type: string,
  init: Record<string, unknown> = {},
): Event => {
  const event = new Event(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  Object.assign(event, init);
  target.dispatchEvent(event);
  return event;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// ---- F01 disabled and read-only ----

test('BUTTO-A03-F01 disabled disables every button, keeps own disabled and ignores clicks', async () => {
  const group = await make({}, ['A', ['B', { disabled: '' }], 'C']);
  const actions = record(group, 'action');
  group.disabled = true;
  await settle(group);
  expect(kids(group).every((el) => el.hasAttribute('disabled'))).toBe(true);
  expect(base(kids(group)[0]!).hasAttribute('disabled')).toBe(true);
  await press(group, 0);
  expect(actions).toHaveLength(0);
  group.disabled = false;
  await settle(group);
  expect(kids(group).map((el) => el.hasAttribute('disabled'))).toEqual([
    false,
    true,
    false,
  ]);
  await press(group, 0);
  expect(actions).toHaveLength(1);
});

test('BUTTO-A03-F01 a disabled group disables its triggers and says why', async () => {
  const group = await make({
    disabled: '',
    'disabled-reason': 'Needs a selection',
    clearable: '',
    mode: 'multiple',
    values: 'Bold',
  });
  expect(part(group, 'clear')!.hasAttribute('disabled')).toBe(true);
  expect(part(group, 'group')!.getAttribute('aria-disabled')).toBe('true');
  const reason = part(group, 'reason')!;
  expect(reason.hidden).toBe(false);
  expect(reason.textContent).toBe('Needs a selection');
  expect(part(group, 'group')!.getAttribute('aria-describedby')).toContain(
    'reason',
  );
  group.disabled = false;
  await settle(group);
  expect(part(group, 'reason')!.hidden).toBe(true);
  expect(part(group, 'group')!.hasAttribute('aria-describedby')).toBe(false);
});

test('BUTTO-A03-F01 read-only keeps the state, blocks clicks, stays focusable and announces itself', async () => {
  const group = await make({ mode: 'single', value: 'Bold', readonly: '' });
  const changes = record(group, 'change');
  const blocked = record(group, 'blocked');
  await press(group, 1);
  expect(group.value).toBe('Bold');
  expect(changes).toHaveLength(0);
  expect(blocked).toHaveLength(1);
  expect(blocked[0]!.detail).toMatchObject({
    value: 'Italic',
    index: 1,
    reason: 'readonly',
  });
  expect(kids(group).some((el) => el.hasAttribute('disabled'))).toBe(false);
  expect(base(kids(group)[0]!).getAttribute('aria-pressed')).toBe('true');
  expect(part(group, 'group')!.getAttribute('aria-describedby')).toContain(
    'readonly-note',
  );
  expect(group.shadowRoot!.getElementById('readonly-note')!.textContent).toBe(
    'Read only',
  );
  group.readOnly = false;
  await settle(group);
  await press(group, 1);
  expect(group.value).toBe('Italic');
});

test('BUTTO-A03-F01 read-only blocks form-submitting buttons before they act', async () => {
  const group = await make({ readonly: '' }, [['Go', { type: 'submit' }]]);
  const clicks: Event[] = [];
  group.addEventListener('war-click', (event) => clicks.push(event));
  await press(group, 0);
  expect(clicks).toHaveLength(0);
});

// ---- F02 loading ----

test('BUTTO-A03-F02 group loading marks buttons and releases them, keeping a own loading', async () => {
  const group = await make({}, ['A', ['B', { loading: '' }]]);
  group.loading = true;
  await settle(group);
  expect(kids(group).every((el) => el.hasAttribute('loading'))).toBe(true);
  expect(base(kids(group)[0]!).getAttribute('aria-busy')).toBe('true');
  group.loading = false;
  await settle(group);
  expect(kids(group).map((el) => el.hasAttribute('loading'))).toEqual([
    false,
    true,
  ]);
});

test('BUTTO-A03-F02 setLoading blocks only that button and reports the change', async () => {
  const group = await make({}, ['A', 'B']);
  const changes = record(group, 'loading-change');
  const actions = record(group, 'action');
  expect(group.setLoading(0)).toBe(true);
  expect(group.setLoading(0)).toBe(true);
  expect(changes).toHaveLength(1);
  expect(changes[0]!.detail).toMatchObject({
    index: 0,
    value: 'A',
    loading: true,
  });
  await settle(group);
  await press(group, 0);
  expect(actions).toHaveLength(0);
  await press(group, 1);
  expect(actions).toHaveLength(1);
  expect(group.setLoading(0, false)).toBe(true);
  expect(kids(group)[0]!.hasAttribute('loading')).toBe(false);
  expect(group.setLoading(9)).toBe(false);
  expect(group.setLoading(document.createElement('war-button'))).toBe(false);
});

test('BUTTO-A03-F02 a loading selectable button cannot be toggled', async () => {
  const group = await make({ mode: 'multiple' }, ['A', ['B', { loading: '' }]]);
  await press(group, 1);
  expect(group.selectedValues).toEqual([]);
});

// ---- F03 tooltips ----

test('BUTTO-A03-F03 a tooltip shows after the delay, also on a disabled button, and hides on leave', async () => {
  vi.useFakeTimers();
  const group = await make({ 'tooltip-delay': '300' }, [
    ['Save', { tooltip: 'Save the file', disabled: '' }],
  ]);
  const tip = part(group, 'tooltip')!;
  expect(tip.hidden).toBe(true);
  fire(kids(group)[0]!, 'pointerover', { pointerType: 'mouse' });
  await vi.advanceTimersByTimeAsync(299);
  await group.updateComplete;
  expect(tip.hidden).toBe(true);
  await vi.advanceTimersByTimeAsync(2);
  await group.updateComplete;
  expect(tip.hidden).toBe(false);
  expect(tip.textContent).toBe('Save the file');
  expect(tip.getAttribute('role')).toBe('tooltip');
  fire(kids(group)[0]!, 'pointerout', { relatedTarget: document.body });
  await group.updateComplete;
  expect(tip.hidden).toBe(true);
});

test('BUTTO-A03-F03 focus shows the tooltip at once and Escape dismisses it', async () => {
  const group = await make({}, [['Save', { tooltip: 'Save the file' }]]);
  fire(kids(group)[0]!, 'focusin');
  await group.updateComplete;
  expect(part(group, 'tooltip')!.hidden).toBe(false);
  fire(kids(group)[0]!, 'keydown', { key: 'Escape' });
  await group.updateComplete;
  expect(part(group, 'tooltip')!.hidden).toBe(true);
  fire(kids(group)[0]!, 'focusin');
  fire(kids(group)[0]!, 'focusout');
  await group.updateComplete;
  expect(part(group, 'tooltip')!.hidden).toBe(true);
});

test('BUTTO-A03-F03 touch hover and buttons without a tooltip show nothing', async () => {
  vi.useFakeTimers();
  const group = await make({ 'tooltip-delay': '0' }, [
    ['A', { tooltip: 'Hint' }],
    'B',
  ]);
  fire(kids(group)[0]!, 'pointerover', { pointerType: 'touch' });
  fire(kids(group)[1]!, 'pointerover', { pointerType: 'mouse' });
  await vi.advanceTimersByTimeAsync(50);
  await group.updateComplete;
  expect(part(group, 'tooltip')!.hidden).toBe(true);
});

test('BUTTO-A03-F03 the tooltip is also the accessible description and long text is capped', async () => {
  const group = await make({}, [['Save', { tooltip: 'x'.repeat(900) }]]);
  expect(base(kids(group)[0]!).getAttribute('aria-description')).toBe(
    'x'.repeat(500),
  );
  fire(kids(group)[0]!, 'focusin');
  await group.updateComplete;
  expect(part(group, 'tooltip')!.textContent).toHaveLength(500);
});

test('BUTTO-A03-F03 an invalid tooltip-delay falls back to the default', async () => {
  const group = await make({ 'tooltip-delay': 'soon' });
  expect(group.tooltipDelay).toBe(500);
  group.setAttribute('tooltip-delay', '-4');
  await settle(group);
  expect(group.tooltipDelay).toBe(0);
});

// ---- F04 badges ----

test('BUTTO-A03-F04 a badge is decorative text that never changes the value or the name', async () => {
  const group = await make({ mode: 'single' }, [
    ['Inbox', { badge: '5' }],
    'Sent',
  ]);
  const badge = kids(group)[0]!.querySelector<HTMLElement>(
    '[data-war-group-badge]',
  )!;
  expect(badge.textContent).toBe('5');
  expect(badge.getAttribute('aria-hidden')).toBe('true');
  expect(badge.getAttribute('slot')).toBe('end');
  await press(group, 0);
  expect(group.value).toBe('Inbox');
  expect(base(kids(group)[0]!).getAttribute('aria-description')).toBe('5');
});

test('BUTTO-A03-F04 the badge label joins the description and big numbers are capped', async () => {
  const group = await make({ 'badge-max': '9' }, [
    ['Inbox', { badge: '120', 'badge-label': 'unread' }],
  ]);
  const el = kids(group)[0]!;
  expect(el.querySelector('[data-war-group-badge]')!.textContent).toBe('9+');
  expect(base(el).getAttribute('aria-description')).toBe('9+ unread');
});

test('BUTTO-A03-F04 empty, negative and removed badges disappear; markup stays text', async () => {
  const group = await make({}, [
    ['A', { badge: '<img src=x>' }],
    ['B', { badge: '-2' }],
    ['C', { badge: ' ' }],
  ]);
  const [a, b, c] = kids(group);
  expect(a!.querySelector('[data-war-group-badge] img')).toBeNull();
  expect(b!.querySelector('[data-war-group-badge]')).toBeNull();
  expect(c!.querySelector('[data-war-group-badge]')).toBeNull();
  a!.removeAttribute('badge');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await settle(group);
  expect(a!.querySelector('[data-war-group-badge]')).toBeNull();
});

test('BUTTO-A03-F04 badge-position is a token placed with logical properties', async () => {
  const group = await make({ 'badge-position': 'top-end' }, [
    ['A', { badge: '3' }],
  ]);
  const el = kids(group)[0]!;
  expect(el.hasAttribute('data-war-group-badge-corner')).toBe(true);
  expect(
    el.querySelector('[data-war-group-badge]')!.getAttribute('style'),
  ).toContain('inset-inline-end:0');
  group.setAttribute('badge-position', 'nowhere');
  await settle(group);
  expect(group.badgePosition).toBe('end');
  expect(el.hasAttribute('data-war-group-badge-corner')).toBe(false);
});

test('BUTTO-A03-F04 a badge is removed when the button leaves the group', async () => {
  const group = await make({}, [['A', { badge: '3' }]]);
  const el = kids(group)[0]!;
  el.remove();
  await settle(group);
  expect(el.querySelector('[data-war-group-badge]')).toBeNull();
});

// ---- F05 links ----

test('BUTTO-A03-F05 links stay out of the selection and keep navigating', async () => {
  const group = await make({ mode: 'single' }, [
    'Docs',
    ['Help', { href: '#help' }],
    'Tips',
  ]);
  expect(kids(group)[1]!.hasAttribute('pressed')).toBe(false);
  expect(base(kids(group)[1]!).localName).toBe('a');
  expect(base(kids(group)[1]!).hasAttribute('aria-pressed')).toBe(false);
  const selects = record(group, 'select');
  const actions = record(group, 'action');
  await press(group, 1);
  expect(group.value).toBeUndefined();
  expect(selects).toHaveLength(1);
  expect(actions).toHaveLength(1);
  await press(group, 2);
  expect(group.value).toBe('Tips');
  expect(group.selectedValues).toEqual(['Tips']);
});

test('BUTTO-A03-F05 the group never cancels a normal or modified link click', async () => {
  const group = await make({}, [['Help', { href: '#help' }]]);
  const anchor = base(kids(group)[0]!);
  for (const init of [
    {},
    { ctrlKey: true },
    { metaKey: true },
    { button: 1 },
  ]) {
    const event = new MouseEvent('click', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    });
    anchor.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  }
});

test('BUTTO-A03-F05 links with a script protocol are blocked', async () => {
  const group = await make({}, [
    ['Bad', { href: 'javascript:alert(1)' }],
    ['Data', { href: 'data:text/html,x' }],
  ]);
  const actions = record(group, 'action');
  for (const el of kids(group)) {
    const event = new MouseEvent('click', {
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    base(el).dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  }
  expect(actions).toHaveLength(0);
});

test('BUTTO-A03-F05 an external link tells assistive technology without changing the label', async () => {
  const group = await make({ mode: 'single' }, [
    ['Docs', { href: 'https://example.test', target: '_blank' }],
  ]);
  const el = kids(group)[0]!;
  const hint = el.querySelector<HTMLElement>('[data-war-group-newtab]')!;
  expect(hint.textContent).toBe(' (opens in a new tab)');
  expect(base(el).getAttribute('rel')).toBe('noopener');
  expect(base(el).hasAttribute('aria-description')).toBe(false);
  el.removeAttribute('target');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await settle(group);
  expect(el.querySelector('[data-war-group-newtab]')).toBeNull();
});

test('BUTTO-A03-F05 a disabled link does not navigate or emit', async () => {
  const group = await make({}, [['Help', { href: '#help', disabled: '' }]]);
  const actions = record(group, 'action');
  await press(group, 0);
  expect(actions).toHaveLength(0);
  expect(base(kids(group)[0]!).hasAttribute('href')).toBe(false);
  expect(base(kids(group)[0]!).getAttribute('aria-disabled')).toBe('true');
});

// ---- F06 confirm ----

const dialog = (group: WarButtonGroup): HTMLElement | null =>
  part(group, 'confirm');
const choose = async (group: WarButtonGroup, name: string): Promise<void> => {
  part(group, name)!.click();
  await settle(group);
};

test('BUTTO-A03-F06 a confirm button asks first and acts only after Confirm', async () => {
  const group = await make({}, [
    ['Delete', { confirm: 'Delete the file?' }],
    'Other',
  ]);
  const actions = record(group, 'action');
  const states = record(group, 'confirm');
  await press(group, 0);
  expect(actions).toHaveLength(0);
  expect(dialog(group)!.getAttribute('role')).toBe('alertdialog');
  expect(dialog(group)!.textContent).toContain('Delete the file?');
  expect(states.map((event) => event.detail.state)).toEqual(['ask']);
  await choose(group, 'confirm-accept');
  expect(actions).toHaveLength(1);
  expect(dialog(group)).toBeNull();
  expect(states.map((event) => event.detail.state)).toEqual(['ask', 'accept']);
  await press(group, 1);
  expect(actions).toHaveLength(2);
});

test('BUTTO-A03-F06 focus lands on Cancel and returns to the button after cancelling', async () => {
  const group = await make({}, [['Delete', { confirm: '' }]]);
  await press(group, 0);
  await settle(group);
  expect(group.shadowRoot!.activeElement).toBe(part(group, 'confirm-cancel'));
  expect(dialog(group)!.textContent).toContain('Are you sure?');
  await choose(group, 'confirm-cancel');
  expect(dialog(group)).toBeNull();
  expect(kids(group)[0]!.shadowRoot!.activeElement).toBe(base(kids(group)[0]!));
});

test('BUTTO-A03-F06 Escape and an outside press cancel without acting', async () => {
  const group = await make({}, [['Delete', { confirm: '' }]]);
  const actions = record(group, 'action');
  const states = record(group, 'confirm');
  await press(group, 0);
  fire(part(group, 'confirm-cancel')!, 'keydown', { key: 'Escape' });
  await settle(group);
  expect(dialog(group)).toBeNull();
  await press(group, 0);
  fire(document.body, 'pointerdown');
  await settle(group);
  expect(dialog(group)).toBeNull();
  expect(actions).toHaveLength(0);
  expect(states.map((event) => event.detail.state)).toEqual([
    'ask',
    'cancel',
    'ask',
    'cancel',
  ]);
});

test('BUTTO-A03-F06 cancelling the ask event skips the prompt; blocked buttons never ask', async () => {
  const group = await make({}, [
    ['Delete', { confirm: '' }],
    ['Busy', { confirm: '', loading: '' }],
  ]);
  group.addEventListener('war-confirm', (event) => event.preventDefault());
  await press(group, 0);
  expect(dialog(group)).toBeNull();
  await press(group, 1);
  expect(dialog(group)).toBeNull();
});

test('BUTTO-A03-F06 confirm-label, popover mode and a single open prompt', async () => {
  const group = await make({ 'confirm-mode': 'popover' }, [
    ['Delete', { confirm: 'Sure?', 'confirm-label': 'Yes, delete' }],
    ['Reset', { confirm: 'Reset?' }],
  ]);
  await press(group, 0);
  expect(dialog(group)!.getAttribute('data-mode')).toBe('popover');
  expect(part(group, 'confirm-accept')!.textContent.trim()).toBe(
    'Yes, delete',
  );
  await press(group, 1);
  expect(group.shadowRoot!.querySelectorAll('[part="confirm"]')).toHaveLength(
    1,
  );
  expect(dialog(group)!.textContent).toContain('Reset?');
  group.setAttribute('confirm-mode', 'weird');
  await settle(group);
  expect(group.confirmMode).toBe('inline');
});

test('BUTTO-A03-F06 the confirmed action runs the async handler once', async () => {
  const group = await make({}, [['Delete', { confirm: '' }]]);
  const handler = vi.fn(() => Promise.resolve());
  group.actionHandler = handler;
  await press(group, 0);
  expect(handler).not.toHaveBeenCalled();
  await choose(group, 'confirm-accept');
  expect(handler).toHaveBeenCalledTimes(1);
});

// ---- F07 async actions ----

function deferred(): {
  promise: Promise<void>;
  resolve: () => void;
  reject: (error: unknown) => void;
} {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  return { promise, resolve, reject };
}

test('BUTTO-A03-F07 the handler promise drives the loading state and ignores duplicate clicks', async () => {
  const group = await make({}, ['Save', 'Other']);
  const gate = deferred();
  const handler = vi.fn((detail: { value: unknown; index: number }) => {
    void detail;
    return gate.promise;
  });
  group.actionHandler = handler;
  const settled = record(group, 'action-settled');
  await press(group, 0);
  expect(kids(group)[0]!.hasAttribute('loading')).toBe(true);
  await press(group, 0);
  await press(group, 0);
  expect(handler).toHaveBeenCalledTimes(1);
  expect(handler.mock.calls[0]![0]).toMatchObject({ value: 'Save', index: 0 });
  expect(kids(group)[1]!.hasAttribute('loading')).toBe(false);
  expect(part(group, 'feedback')!.textContent).toBe('Save in progress');
  gate.resolve();
  await settle(group);
  await Promise.resolve();
  expect(kids(group)[0]!.hasAttribute('loading')).toBe(false);
  expect(settled.map((event) => event.detail.status)).toEqual(['success']);
});

test('BUTTO-A03-F07 a rejection shows an error state and can be retried', async () => {
  const group = await make({}, ['Save']);
  let fail = true;
  group.actionHandler = () =>
    fail ? Promise.reject(new Error('boom')) : Promise.resolve();
  const settled = record(group, 'action-settled');
  await press(group, 0);
  await Promise.resolve();
  await settle(group);
  expect(settled[0]!.detail).toMatchObject({ status: 'error' });
  expect((settled[0]!.detail.error as Error).message).toBe('boom');
  expect(kids(group)[0]!.hasAttribute('data-war-group-error')).toBe(true);
  expect(kids(group)[0]!.hasAttribute('loading')).toBe(false);
  expect(part(group, 'feedback')!.textContent).toBe('Save failed');
  fail = false;
  await press(group, 0);
  await Promise.resolve();
  await settle(group);
  expect(kids(group)[0]!.hasAttribute('data-war-group-error')).toBe(false);
  expect(settled.map((event) => event.detail.status)).toEqual([
    'error',
    'success',
  ]);
});

test('BUTTO-A03-F07 a handler that throws or returns a plain value settles at once', async () => {
  const group = await make({}, ['Save']);
  const settled = record(group, 'action-settled');
  group.actionHandler = () => {
    throw new Error('sync');
  };
  await press(group, 0);
  expect(settled[0]!.detail.status).toBe('error');
  group.actionHandler = () => 42;
  await press(group, 0);
  expect(settled[1]!.detail.status).toBe('success');
  expect(kids(group)[0]!.hasAttribute('loading')).toBe(false);
});

test('BUTTO-A03-F07 a timeout aborts the signal and ignores the late result', async () => {
  vi.useFakeTimers();
  const group = await make({ 'action-timeout': '1000' }, ['Save']);
  const gate = deferred();
  let signal: AbortSignal | undefined;
  group.actionHandler = (detail) => {
    signal = detail.signal;
    return gate.promise;
  };
  const settled = record(group, 'action-settled');
  await press(group, 0);
  await vi.advanceTimersByTimeAsync(1001);
  expect(settled.map((event) => event.detail.status)).toEqual(['timeout']);
  expect(signal!.aborted).toBe(true);
  expect(kids(group)[0]!.hasAttribute('loading')).toBe(false);
  gate.resolve();
  await vi.advanceTimersByTimeAsync(10);
  expect(settled).toHaveLength(1);
});

test('BUTTO-A03-F07 removing the group aborts the work and stays silent', async () => {
  const group = await make({}, ['Save']);
  const gate = deferred();
  let signal: AbortSignal | undefined;
  group.actionHandler = (detail) => {
    signal = detail.signal;
    return gate.promise;
  };
  const settled = record(group, 'action-settled');
  const el = kids(group)[0]!;
  await press(group, 0);
  group.remove();
  expect(signal!.aborted).toBe(true);
  expect(el.hasAttribute('loading')).toBe(false);
  gate.resolve();
  await Promise.resolve();
  await Promise.resolve();
  expect(settled).toHaveLength(0);
});

// ---- F08 repeat ----

const hold = (group: WarButtonGroup, index: number): void => {
  fire(kids(group)[index]!, 'pointerdown', { button: 0, pointerType: 'mouse' });
};
const release = (group: WarButtonGroup, index: number): void => {
  fire(kids(group)[index]!, 'pointerup');
  kids(group)[index]!.click();
};

test('BUTTO-A03-F08 holding a repeat button repeats after the delay and stops on release', async () => {
  vi.useFakeTimers();
  const group = await make(
    { 'repeat-delay': '400', 'repeat-interval': '100' },
    [['+', { repeat: '' }]],
  );
  const repeats = record(group, 'repeat');
  const actions = record(group, 'action');
  hold(group, 0);
  await vi.advanceTimersByTimeAsync(399);
  expect(actions).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(2);
  expect(repeats.map((event) => event.detail.count)).toEqual([1]);
  await vi.advanceTimersByTimeAsync(250);
  expect(repeats).toHaveLength(3);
  expect(actions).toHaveLength(3);
  release(group, 0);
  await vi.advanceTimersByTimeAsync(1000);
  expect(repeats).toHaveLength(3);
  expect(actions).toHaveLength(3);
});

test('BUTTO-A03-F08 a short press is one normal click', async () => {
  vi.useFakeTimers();
  const group = await make({}, [['+', { repeat: '' }]]);
  const actions = record(group, 'action');
  hold(group, 0);
  await vi.advanceTimersByTimeAsync(100);
  release(group, 0);
  await vi.advanceTimersByTimeAsync(2000);
  expect(actions).toHaveLength(1);
});

test('BUTTO-A03-F08 the click that ends a hold is swallowed and the next click works', async () => {
  vi.useFakeTimers();
  const group = await make({ 'repeat-delay': '0', 'repeat-interval': '100' }, [
    ['+', { repeat: '' }],
  ]);
  const actions = record(group, 'action');
  hold(group, 0);
  await vi.advanceTimersByTimeAsync(10);
  expect(actions).toHaveLength(1);
  release(group, 0);
  expect(actions).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(5);
  kids(group)[0]!.click();
  expect(actions).toHaveLength(2);
});

test('BUTTO-A03-F08 blocked, read-only or non-repeat buttons never repeat; blur stops a hold', async () => {
  vi.useFakeTimers();
  const group = await make({ 'repeat-delay': '0' }, [
    ['+', { repeat: '', disabled: '' }],
    ['-', { repeat: '' }],
    'plain',
  ]);
  const repeats = record(group, 'repeat');
  hold(group, 0);
  hold(group, 2);
  group.readOnly = true;
  await settle(group);
  hold(group, 1);
  await vi.advanceTimersByTimeAsync(500);
  expect(repeats).toHaveLength(0);
  group.readOnly = false;
  await settle(group);
  hold(group, 1);
  await vi.advanceTimersByTimeAsync(10);
  expect(repeats).toHaveLength(1);
  fire(kids(group)[1]!, 'focusout');
  await vi.advanceTimersByTimeAsync(1000);
  expect(repeats).toHaveLength(1);
});

test('BUTTO-A03-F08 reduced motion slows the interval and invalid timing falls back', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  try {
    const group = await make({ 'repeat-delay': '0', 'repeat-interval': '50' }, [
      ['+', { repeat: '' }],
    ]);
    const repeats = record(group, 'repeat');
    hold(group, 0);
    await vi.advanceTimersByTimeAsync(10);
    await vi.advanceTimersByTimeAsync(235);
    expect(repeats).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(10);
    expect(repeats).toHaveLength(2);
    fire(kids(group)[0]!, 'focusout');
  } finally {
    vi.unstubAllGlobals();
  }
});

test('BUTTO-A03-F08 holding Space repeats too and keyup stops it', async () => {
  vi.useFakeTimers();
  const group = await make({ 'repeat-delay': '0', 'repeat-interval': '100' }, [
    ['+', { repeat: '' }],
  ]);
  const repeats = record(group, 'repeat');
  fire(kids(group)[0]!, 'keydown', { key: ' ', repeat: false });
  await vi.advanceTimersByTimeAsync(120);
  expect(repeats).toHaveLength(2);
  fire(kids(group)[0]!, 'keyup', { key: ' ' });
  await vi.advanceTimersByTimeAsync(500);
  expect(repeats).toHaveLength(2);
});

test('BUTTO-A03-F08 the context menu is suppressed only while repeating', async () => {
  vi.useFakeTimers();
  const group = await make({}, [['+', { repeat: '' }]]);
  expect(fire(kids(group)[0]!, 'contextmenu').defaultPrevented).toBe(false);
  hold(group, 0);
  expect(fire(kids(group)[0]!, 'contextmenu').defaultPrevented).toBe(true);
  fire(kids(group)[0]!, 'pointerup');
});

// ---- F09 toggle buttons ----

test('BUTTO-A03-F09 a button with pressed toggles itself and exposes aria-pressed', async () => {
  const group = await make({}, [
    ['Bold', { pressed: 'false' }],
    ['Italic', { pressed: 'true' }],
    'Plain',
  ]);
  const toggles = record(group, 'toggle');
  expect(
    kids(group).map((el) => base(el).getAttribute('aria-pressed')),
  ).toEqual(['false', 'true', null]);
  await press(group, 0);
  await press(group, 1);
  await press(group, 2);
  expect(
    kids(group).map((el) => base(el).getAttribute('aria-pressed')),
  ).toEqual(['true', 'false', null]);
  expect(
    toggles.map((event) => [event.detail.index, event.detail.pressed]),
  ).toEqual([
    [0, true],
    [1, false],
  ]);
  expect(group.pressedValues).toEqual(['Bold']);
});

test('BUTTO-A03-F09 the toggle can be cancelled and rapid clicks flip every time', async () => {
  const group = await make({}, [['Bold', { pressed: 'false' }]]);
  group.addEventListener('war-toggle', (event) => event.preventDefault(), {
    once: true,
  });
  await press(group, 0);
  expect(kids(group)[0]!.getAttribute('pressed')).toBe('false');
  for (let i = 0; i < 5; i++) kids(group)[0]!.click();
  await settle(group);
  expect(kids(group)[0]!.getAttribute('pressed')).toBe('true');
});

test('BUTTO-A03-F09 disabled, read-only and link buttons do not toggle', async () => {
  const group = await make({}, [
    ['A', { pressed: 'false', disabled: '' }],
    ['B', { pressed: 'false', href: '#b' }],
    ['C', { pressed: 'false' }],
  ]);
  await press(group, 0);
  await press(group, 1);
  expect(kids(group)[0]!.getAttribute('pressed')).toBe('false');
  expect(kids(group)[1]!.getAttribute('pressed')).toBe('false');
  group.readOnly = true;
  await settle(group);
  await press(group, 2);
  expect(kids(group)[2]!.getAttribute('pressed')).toBe('false');
});

test('BUTTO-A03-F09 selection modes keep managing pressed and pressedValues is empty there', async () => {
  const group = await make({ mode: 'multiple', values: 'Bold' }, [
    'Bold',
    'Italic',
  ]);
  expect(group.pressedValues).toEqual([]);
  await press(group, 1);
  expect(group.selectedValues).toEqual(['Bold', 'Italic']);
});

// ---- F10 rich content ----

test('BUTTO-A03-F10 label-overflow controls long content and falls back for invalid values', async () => {
  const group = await make({ 'label-overflow': 'ellipsis' });
  expect(part(group, 'group')!.hasAttribute('data-truncate')).toBe(true);
  group.setAttribute('label-overflow', 'wrap');
  await settle(group);
  expect(part(group, 'group')!.getAttribute('data-label-overflow')).toBe(
    'wrap',
  );
  expect(part(group, 'group')!.hasAttribute('data-truncate')).toBe(false);
  group.setAttribute('label-overflow', 'explode');
  await settle(group);
  expect(group.labelOverflow).toBe('none');
});

test('BUTTO-A03-F10 icons and markup in slots do not change the value and stay in place', async () => {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Rich');
  group.setAttribute('mode', 'single');
  const rich = button('Home');
  const icon = document.createElement('span');
  icon.slot = 'start';
  icon.textContent = '★';
  rich.prepend(icon);
  const strong = document.createElement('strong');
  strong.textContent = '!';
  rich.append(strong);
  group.append(rich);
  document.body.append(group);
  await settle(group);
  rich.click();
  await settle(group);
  expect(group.value).toBe('★Home!');
  expect(rich.querySelector('[slot="start"]')).toBe(icon);
});

test('BUTTO-A03-F10 an empty button without a name warns once in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarButtonGroup.development = true;
  WarUITestMode.silentWarnings = false;
  try {
    const group = await make({}, ['', ['', { label: 'Named' }]]);
    expect(group).toBeTruthy();
    const messages = warn.mock.calls.filter((call) =>
      String(call[0]).includes('no accessible name'),
    );
    expect(messages.length).toBeGreaterThanOrEqual(1);
    const before = messages.length;
    group.requestUpdate();
    await settle(group);
    expect(
      warn.mock.calls.filter((call) =>
        String(call[0]).includes('no accessible name'),
      ),
    ).toHaveLength(before);
  } finally {
    WarButtonGroup.development = false;
  }
});

// ---- F11 undo ----

test('BUTTO-A03-F11 an undo button acts at once and offers Undo in a live region', async () => {
  const group = await make({}, [['Archive', { undo: 'Archived' }], 'Other']);
  const actions = record(group, 'action');
  const region = part(group, 'undo')!;
  expect(region.getAttribute('role')).toBe('status');
  await press(group, 0);
  expect(actions).toHaveLength(1);
  expect(region.textContent).toContain('Archived');
  expect(part(group, 'undo-button')!.textContent.trim()).toBe('Undo');
  await press(group, 1);
  expect(region.textContent).toContain('Archived');
});

test('BUTTO-A03-F11 Undo emits war-undo, closes the offer and returns focus', async () => {
  const group = await make({}, [['Archive', { undo: '' }]]);
  const undos = record(group, 'undo');
  await press(group, 0);
  expect(part(group, 'undo')!.textContent).toContain('Archive done');
  part(group, 'undo-button')!.click();
  await settle(group);
  expect(undos).toHaveLength(1);
  expect(undos[0]!.detail).toMatchObject({ value: 'Archive', index: 0 });
  expect(part(group, 'undo-button')).toBeNull();
  expect(kids(group)[0]!.shadowRoot!.activeElement).toBe(base(kids(group)[0]!));
});

test('BUTTO-A03-F11 the offer expires after undo-duration and a new action replaces it', async () => {
  vi.useFakeTimers();
  const group = await make({ 'undo-duration': '2000' }, [
    ['Archive', { undo: '' }],
    ['Delete', { undo: '' }],
  ]);
  const expired = record(group, 'undo-expire');
  await press(group, 0);
  await vi.advanceTimersByTimeAsync(1999);
  expect(expired).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(2);
  await group.updateComplete;
  expect(expired.map((event) => event.detail.reason)).toEqual(['timeout']);
  expect(part(group, 'undo-button')).toBeNull();
  await press(group, 0);
  await press(group, 1);
  expect(expired.map((event) => event.detail.reason)).toEqual([
    'timeout',
    'replaced',
  ]);
  expect(part(group, 'undo')!.textContent).toContain('Delete done');
});

test('BUTTO-A03-F11 focus or hover pauses the timer and Escape dismisses the offer', async () => {
  vi.useFakeTimers();
  const group = await make({ 'undo-duration': '1000' }, [
    ['Archive', { undo: '' }],
  ]);
  const expired = record(group, 'undo-expire');
  await press(group, 0);
  fire(part(group, 'undo')!, 'focusin');
  await vi.advanceTimersByTimeAsync(5000);
  expect(expired).toHaveLength(0);
  fire(part(group, 'undo')!, 'keydown', { key: 'Escape' });
  await group.updateComplete;
  expect(expired.map((event) => event.detail.reason)).toEqual(['dismissed']);
  expect(part(group, 'undo-button')).toBeNull();
});

test('BUTTO-A03-F11 a refused selection offers no undo and invalid durations are clamped', async () => {
  const group = await make(
    { mode: 'single', required: '', value: 'A', 'undo-duration': '5' },
    [['A', { undo: '' }], 'B'],
  );
  expect(group.undoDuration).toBe(500);
  await press(group, 0);
  expect(part(group, 'undo-button')).toBeNull();
  await press(group, 1);
  expect(part(group, 'undo-button')).toBeNull();
});

// ---- F12 group events ----

test('BUTTO-A03-F12 select comes after the button click and before action', async () => {
  const group = await make({}, ['Save']);
  const order: string[] = [];
  for (const name of ['war-click', 'war-select', 'war-action'])
    group.addEventListener(name, () => order.push(name));
  await press(group, 0);
  expect(order).toEqual(['war-click', 'war-select', 'war-action']);
});

test('BUTTO-A03-F12 selection modes emit select, change-request and change with value and index', async () => {
  const group = await make({ mode: 'multiple' }, ['A', 'B', 'C']);
  const order: string[] = [];
  for (const name of [
    'war-select',
    'war-change-request',
    'war-change',
    'war-action',
  ])
    group.addEventListener(name, () => order.push(name));
  const changes = record(group, 'change');
  const selects = record(group, 'select');
  await press(group, 2);
  await press(group, 0);
  expect(order).toEqual([
    'war-select',
    'war-change-request',
    'war-change',
    'war-select',
    'war-change-request',
    'war-change',
  ]);
  expect(selects[0]!.detail).toMatchObject({
    value: 'C',
    index: 2,
    mode: 'multiple',
  });
  expect(changes[1]!.detail).toMatchObject({
    values: ['A', 'C'],
    index: 0,
    indices: [0, 2],
  });
});

test('BUTTO-A03-F12 a cancelled change request changes nothing and an empty selection has index -1', async () => {
  const group = await make({ mode: 'single' }, ['A', 'B']);
  const changes = record(group, 'change');
  group.addEventListener(
    'war-change-request',
    (event) => event.preventDefault(),
    { once: true },
  );
  await press(group, 0);
  expect(group.value).toBeUndefined();
  expect(changes).toHaveLength(0);
  await press(group, 0);
  await press(group, 0);
  expect(changes[1]!.detail).toMatchObject({
    value: null,
    index: -1,
    indices: [],
  });
});

test('BUTTO-A03-F12 a throwing action handler does not stop the group events or later clicks', async () => {
  const group = await make({}, ['A', 'B']);
  group.actionHandler = () => {
    throw new Error('handler');
  };
  const selects = record(group, 'select');
  const settled = record(group, 'action-settled');
  await press(group, 0);
  await press(group, 1);
  expect(selects).toHaveLength(2);
  expect(settled.map((event) => event.detail.status)).toEqual([
    'error',
    'error',
  ]);
});

test('BUTTO-A03-F12 rapid clicks emit one select per click in order', async () => {
  const group = await make({}, ['A', 'B']);
  const selects = record(group, 'select');
  kids(group)[0]!.click();
  kids(group)[1]!.click();
  kids(group)[0]!.click();
  expect(selects.map((event) => event.detail.index)).toEqual([0, 1, 0]);
});

test('BUTTO-A03-F12 blocked buttons emit nothing', async () => {
  const group = await make({}, [['A', { 'soft-disabled': '' }]]);
  const selects = record(group, 'select');
  await press(group, 0);
  expect(selects).toHaveLength(0);
});
