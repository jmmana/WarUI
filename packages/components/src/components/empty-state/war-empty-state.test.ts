import { afterEach, expect, test, vi } from 'vitest';
import {
  WarEmptyState,
  warEmptyStateTokens,
  type WarEmptyStateActionDetail,
} from './war-empty-state.js';

afterEach(() => document.body.replaceChildren());

async function mount(init: Partial<WarEmptyState> = {}) {
  const state = Object.assign(new WarEmptyState(), init);
  document.body.append(state);
  await state.updateComplete;
  return { state, root: state.shadowRoot! };
}

test('EMPT-A01-F01 renders translatable supporting text and safely ignores invalid copy', async () => {
  const { state, root } = await mount({
    title: 'مساحة فارغة',
    description: 'Explanation',
    dir: 'rtl',
  });
  expect(root.querySelector('h2')?.textContent).toBe(state.title);
  expect(root.querySelector('[role=status]')?.textContent).toContain(
    'Explanation',
  );
  Object.assign(state, { title: {}, description: null });
  await state.updateComplete;
  expect(root.querySelector('h2')).toBeNull();
  expect(root.querySelector('[part=description]')).toBeNull();
});

test('EMPT-A01-F02 preserves author-supplied alternative text and supports missing art', async () => {
  const { state, root } = await mount();
  const slot = root.querySelector<HTMLSlotElement>('slot[name=image]');
  expect(slot?.assignedElements()).toEqual([]);
  const image = document.createElement('img');
  image.alt = 'Archived folder';
  image.slot = 'image';
  state.append(image);
  expect(slot?.assignedElements()).toEqual([image]);
  expect(image.alt).toBe('Archived folder');
  image.alt = '';
  expect(image.getAttribute('alt')).toBe('');
});

test('EMPT-A01-F03 uses decorative theme-aware art and rejects an unknown illustration', async () => {
  const { state, root } = await mount({ illustration: 'no-results' });
  expect(root.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  expect(root.querySelector('svg')?.getAttribute('stroke')).toBe(
    'currentColor',
  );
  state.setAttribute('illustration', 'invalid');
  await state.updateComplete;
  expect(root.querySelector('svg')).toBeNull();
});

test('EMPT-A01-F04 prioritizes the icon and falls back to art for an invalid icon', async () => {
  const { state, root } = await mount({
    illustration: 'no-data',
    icon: 'check',
    size: 'xs',
  });
  expect(root.querySelector('path')?.getAttribute('d')).toContain('L20');
  expect(state.getAttribute('size')).toBe('xs');
  state.setAttribute('icon', 'unknown');
  await state.updateComplete;
  expect(root.querySelector('path')?.getAttribute('d')).toContain('h18');
});

test('EMPT-A01-F05 emits typed events for native slotted controls and skips disabled ones', async () => {
  const { state, root } = await mount();
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  const button = document.createElement('button');
  button.slot = 'actions';
  state.append(button);
  expect(
    root
      .querySelector<HTMLSlotElement>('slot[name=actions]')
      ?.assignedElements(),
  ).toEqual([button]);
  button.click();
  expect(event.mock.calls[0]?.[0].detail).toEqual({
    action: 'custom',
    source: 'user',
  });
  button.disabled = true;
  button.click();
  expect(event).toHaveBeenCalledTimes(1);
});

test.each([
  ['EMPT-A01-F06', 'first-use', 'Welcome', 'create'],
  ['EMPT-A01-F07', 'no-results', 'No results', 'clear-filters'],
  ['EMPT-A01-F09', 'error', 'Something went wrong', 'retry'],
  ['EMPT-A01-F10', 'forbidden', 'Access needed', 'request-access'],
  ['EMPT-A01-F11', 'offline', 'You are offline', 'retry'],
  ['EMPT-A01-F12', 'coming-soon', 'Coming soon', 'subscribe'],
] as const)(
  '%s renders %s and emits its action safely',
  async (_id, type, heading, action) => {
    const { state, root } = await mount({ type });
    const event =
      vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
    state.addEventListener('war-action', event);
    expect(root.querySelector('h2')?.textContent).toBe(heading);
    root.querySelector('button')?.click();
    expect(event.mock.calls[0]?.[0].detail).toEqual({ action, source: 'user' });
    expect(event.mock.calls[0]?.[0].composed).toBe(true);
    state.setAttribute('type', 'invalid');
    await state.updateComplete;
    expect(root.querySelector('button')).toBeNull();
    expect(root.querySelector('h2')).toBeNull();
  },
);

test('EMPT-A01-F06 and F08 expose loading and use the configured semantic tone', async () => {
  const { state, root } = await mount({ type: 'completed', tone: 'success' });
  expect(root.querySelector('h2')?.textContent).toBe('All done');
  expect(state.getAttribute('tone')).toBe('success');
  state.setAttribute('tone', 'invalid');
  state.type = 'first-use';
  state.loading = true;
  await state.updateComplete;
  expect(state.hasAttribute('tone')).toBe(false);
  expect(root.querySelector('[role=status]')?.textContent?.trim()).toBe(
    'Loading…',
  );
  expect(root.querySelector('button')).toBeNull();
});

test('EMPT-A01-F07 isolates literal user queries and omits an empty query', async () => {
  const query = '<img src=x onerror=alert(1)>';
  const { state, root } = await mount({ type: 'no-results', query });
  expect(root.querySelector('bdi')?.textContent).toBe(query);
  expect(root.querySelector('img')).toBeNull();
  state.query = '';
  await state.updateComplete;
  expect(root.querySelector('bdi')).toBeNull();
});

test('EMPT-A01-F09 exposes native details and filters unsafe help links', async () => {
  const { state, root } = await mount({
    type: 'error',
    details: 'Service offline',
    helpUrl: 'javascript:alert(1)',
  });
  expect(root.querySelector('details summary')?.textContent).toBe('Details');
  expect(root.querySelector('a')).toBeNull();
  state.helpUrl = 'https://example.com/help';
  await state.updateComplete;
  expect(root.querySelector('a')?.href).toBe(state.helpUrl);
});

test('EMPT-A01-F10 avoids error details in the forbidden preset', async () => {
  const { root } = await mount({
    type: 'forbidden',
    details: 'Private record',
    helpUrl: 'https://example.com/private',
  });
  expect(root.textContent).not.toContain('Private record');
  expect(root.querySelector('a')).toBeNull();
});

test('EMPT-A01-F11 retries once on reconnection and skips hidden states', async () => {
  const { state } = await mount({ type: 'offline', online: false });
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  state.online = true;
  await state.updateComplete;
  expect(event.mock.calls[0]?.[0].detail).toEqual({
    action: 'retry',
    source: 'connection',
  });
  state.requestUpdate();
  await state.updateComplete;
  state.online = false;
  await state.updateComplete;
  state.hidden = true;
  state.online = true;
  await state.updateComplete;
  expect(event).toHaveBeenCalledTimes(1);
});

test('EMPT-A01-F12 localizes dates and ignores malformed values', async () => {
  const { state, root } = await mount({
    type: 'coming-soon',
    date: '2027-01-15',
    lang: 'es-CO',
  });
  expect(root.querySelector('time')?.getAttribute('datetime')).toBe(
    '2027-01-15',
  );
  expect(root.querySelector('time')?.textContent).toContain('enero');
  state.date = 'invalid';
  await state.updateComplete;
  expect(root.querySelector('time')).toBeNull();
});

test.each([
  ['EMPT-A02-F01', 'variant', 'page'],
  ['EMPT-A02-F02', 'variant', 'inline'],
  ['EMPT-A02-F04', 'layout', 'horizontal'],
  ['EMPT-A02-F05', 'size', 'lg'],
  ['EMPT-A02-F06', 'align', 'start'],
  ['EMPT-A02-F07', 'appearance', 'outlined'],
] as const)(
  '%s applies %s and falls back for invalid inputs',
  async (_id, name, value) => {
    const { state, root } = await mount({ title: 'Heading', dir: 'rtl' });
    state.setAttribute(name, value);
    await state.updateComplete;
    expect(state.getAttribute(name)).toBe(value);
    expect(root.querySelector('h2')?.textContent).toBe('Heading');
    state.setAttribute(name, 'invalid');
    await state.updateComplete;
    expect(state.hasAttribute(name)).toBe(false);
  },
);

test('EMPT-A02-F03 preserves native row and spanning cell semantics', async () => {
  const table = document.createElement('table');
  const cell = table.createTBody().insertRow().insertCell();
  cell.colSpan = 12;
  const state = new WarEmptyState();
  state.for = 'table';
  state.type = 'no-results';
  cell.append(state);
  document.body.append(table);
  await state.updateComplete;
  expect(table.querySelector('tbody > tr > td')).toBe(cell);
  expect(cell.colSpan).toBe(12);
  expect(state.getAttribute('for')).toBe('table');
  state.setAttribute('for', 'invalid target');
  await state.updateComplete;
  expect(state.hasAttribute('for')).toBe(false);
});

test('EMPT-A02-F08 safely clamps width and preserves wrapped text', async () => {
  const { root, state } = await mount({ title: 'Long heading', maxWidth: 20 });
  const section = root.querySelector<HTMLElement>('section');
  expect(section?.style.getPropertyValue('--war-empty-state-max-width')).toBe(
    '20ch',
  );
  expect(root.querySelector('h2')?.textContent).toBe('Long heading');
  state.maxWidth = Infinity;
  await state.updateComplete;
  expect(section?.style.getPropertyValue('--war-empty-state-max-width')).toBe(
    '65ch',
  );
});

test('EMPT-A02-F09 exposes sticky position and validates the offset', async () => {
  const { state } = await mount({ sticky: true, stickyOffset: 20 });
  expect(state.hasAttribute('sticky')).toBe(true);
  expect(state.style.getPropertyValue('--war-empty-state-sticky-offset')).toBe(
    '20px',
  );
  state.stickyOffset = -7;
  await state.updateComplete;
  expect(state.style.getPropertyValue('--war-empty-state-sticky-offset')).toBe(
    '0px',
  );
});

test('EMPT-A02-F10 responsive layout remains opt-in and controls remain reachable', async () => {
  const { state, root } = await mount({ type: 'first-use', responsive: true });
  expect(state.hasAttribute('responsive')).toBe(true);
  expect(root.querySelector('button')?.tabIndex).toBe(0);
  state.removeAttribute('responsive');
  await state.updateComplete;
  expect(state.responsive).toBe(false);
});

test('EMPT-A02-F11 delays the skeleton and never flashes empty content', async () => {
  vi.useFakeTimers();
  try {
    const { state, root } = await mount({
      loading: true,
      delay: 100,
      type: 'first-use',
    });
    expect(root.querySelector('section')?.getAttribute('aria-busy')).toBe(
      'true',
    );
    expect(root.querySelector('h2, .skeleton')).toBeNull();
    await vi.advanceTimersByTimeAsync(100);
    await state.updateComplete;
    expect(root.querySelector('.skeleton')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    state.loading = false;
    await state.updateComplete;
    expect(root.querySelector('h2')?.textContent).toBe('Welcome');
    expect(root.querySelector('.skeleton')).toBeNull();
    state.delay = -1;
    state.loading = true;
    await state.updateComplete;
    expect(root.querySelector('.skeleton')).not.toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

test('EMPT-A02-F12 renders populated and empty views in the same section', async () => {
  const { root, state } = await mount({ type: 'completed', transition: true });
  const section = root.querySelector('section');
  state.filled = true;
  await state.updateComplete;
  expect(state.hasAttribute('transition')).toBe(true);
  expect(root.querySelector('section')).toBe(section);
  expect(root.querySelector('.filled slot')).not.toBeNull();
  state.filled = false;
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('All done');
});

test('EMPT-A03-F01 respects permission, the disabled control and the reason', async () => {
  const { root, state } = await mount({
    type: 'first-use',
    canCreate: false,
    createReason: 'Not available',
  });
  expect(root.querySelector('button')).toBeNull();
  expect(root.textContent).toContain('Not available');
  state.createDenied = 'disable';
  await state.updateComplete;
  expect(root.querySelector('button')?.disabled).toBe(true);
  state.canCreate = true;
  await state.updateComplete;
  expect(root.querySelector('button')?.disabled).toBe(false);
});

test('EMPT-A03-F02 emits file payloads and keeps import opt-in', async () => {
  const { root, state } = await mount({ importEnabled: true });
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  const file = new File(['value'], 'data.csv');
  const input = root.querySelector<HTMLInputElement>('input[type=file]');
  expect(input?.labels?.[0]?.textContent).toContain('Import files');
  Object.defineProperty(input, 'files', { value: [file] });
  input?.dispatchEvent(new Event('change'));
  expect(event.mock.calls[0]?.[0].detail.files).toEqual([file]);
  state.importEnabled = false;
  await state.updateComplete;
  expect(root.querySelector('input')).toBeNull();
});

test('EMPT-A03-F03 shows a count and exposes the typed filter reset', async () => {
  const { root, state } = await mount({ type: 'no-results', filterCount: 3 });
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  const button = root.querySelector('button');
  expect(button?.textContent).toContain('Clear filters (3)');
  button?.click();
  state.clearFilters();
  expect(event.mock.calls.map(([item]) => item.detail.action)).toEqual([
    'clear-filters',
    'clear-filters',
  ]);
  state.filterCount = -1;
  await state.updateComplete;
  expect(root.querySelector('button')?.textContent).not.toContain('(-1)');
});

test('EMPT-A03-F04 emits the literal suggestion and ignores empty values', async () => {
  const { root, state } = await mount({ suggestions: ['<test>', ''] });
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  const suggestions = root.querySelectorAll(
    'ul[aria-label=Suggestions] button',
  );
  expect(suggestions).toHaveLength(1);
  (suggestions[0] as HTMLButtonElement).click();
  expect(event.mock.calls[0]?.[0].detail).toMatchObject({
    action: 'suggestion',
    value: '<test>',
  });
});

test('EMPT-A03-F05 describes checklist completion as text', async () => {
  const { root } = await mount({
    steps: [{ label: 'First', done: true }, { label: 'Second' }, { label: '' }],
  });
  const steps = [...root.querySelectorAll('li')].map(
    (item) => item.textContent,
  );
  expect(steps).toEqual(['Complete: First', 'To do: Second']);
});

test('EMPT-A03-F06 marks external destinations and filters unsafe links', async () => {
  const { root } = await mount({
    helpLinks: [
      { label: 'Help', href: 'https://example.com' },
      { label: 'Unsafe', href: 'javascript:bad()' },
    ],
  });
  expect(root.querySelectorAll('a')).toHaveLength(1);
  expect(root.querySelector('a')?.textContent).toContain('external link');
});

test('EMPT-A03-F07 loads tutorial only after activation and ignores unsafe media', async () => {
  const { root, state } = await mount({
    media: { label: 'Tutorial', href: 'https://example.com/tutorial.mp4' },
  });
  expect(root.querySelector('video')).toBeNull();
  root.querySelector('button')?.click();
  await state.updateComplete;
  await vi.waitFor(() => expect(root.querySelector('video')?.getAttribute('preload')).toBe('none'));
  expect(root.querySelector('video')?.hasAttribute('autoplay')).toBe(false);
  state.media = { label: 'Unsafe', href: 'javascript:bad()' };
  await state.updateComplete;
  expect(root.querySelector('video,button')).toBeNull();
});

test('EMPT-A03-F08 forwards support context through an event', async () => {
  const { root, state } = await mount({
    support: 'Ask for help',
    actionContext: 'Invoice entry',
  });
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  root.querySelector('button')?.click();
  expect(event.mock.calls[0]?.[0].detail).toMatchObject({
    action: 'support',
    context: 'Invoice entry',
  });
  state.support = '';
  await state.updateComplete;
  expect(root.querySelector('button')).toBeNull();
});

test('EMPT-A03-F09 remembers dismissal only with a supplied key and offers reset', async () => {
  const settings = { dismissible: true, persistKey: 'dismiss-test' };
  const { root, state } = await mount(settings);
  root.querySelector('button')?.click();
  await state.updateComplete;
  const next = await mount(settings);
  expect(next.root.querySelector('section')).toBeNull();
  next.state.resetDismissal();
  await next.state.updateComplete;
  expect(next.root.querySelector('section')).not.toBeNull();
});

test('EMPT-A03-F10 retries once with the timer or immediately on user activation', async () => {
  vi.useFakeTimers();
  try {
    const { root, state } = await mount({ type: 'error', retryIn: 1000 });
    const event =
      vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
    state.addEventListener('war-action', event);
    expect(root.textContent).toContain('Retrying in 1 s');
    await vi.advanceTimersByTimeAsync(2000);
    expect(event.mock.calls[0]?.[0].detail).toMatchObject({
      action: 'retry',
      source: 'timer',
    });
    state.retryIn = 2000;
    await state.updateComplete;
    root.querySelector('button')?.click();
    await vi.advanceTimersByTimeAsync(3000);
    expect(event.mock.calls.map(([item]) => item.detail.source)).toEqual([
      'timer',
      'user',
    ]);
  } finally {
    vi.useRealTimers();
  }
});

test('EMPT-A03-F11 offers one undo action and expires an untouched offer', async () => {
  vi.useFakeTimers();
  try {
    const { root, state } = await mount({ undo: 1000 });
    const event =
      vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
    state.addEventListener('war-action', event);
    root.querySelector('button')?.click();
    await state.updateComplete;
    expect(event.mock.calls[0]?.[0].detail.action).toBe('undo');
    expect(root.querySelector('button')).toBeNull();
    state.undo = 2000;
    await state.updateComplete;
    expect(root.querySelector('button')?.textContent?.trim()).toBe('Undo');
    await vi.advanceTimersByTimeAsync(2000);
    await state.updateComplete;
    expect(root.querySelector('button')).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

test('EMPT-A03-F12 action payload preserves context unchanged and bubbles', async () => {
  const context = { record: 1 };
  const { root, state } = await mount({
    type: 'first-use',
    actionContext: context,
  });
  const event =
    vi.fn<(event: CustomEvent<WarEmptyStateActionDetail>) => void>();
  state.addEventListener('war-action', event);
  root.querySelector('button')?.click();
  expect(event.mock.calls[0]?.[0].detail.context).toBe(context);
  expect(event.mock.calls[0]?.[0].bubbles).toBe(true);
});

test('EMPT-A04-F01 follows the collection and ignores malformed items', async () => {
  const { root, state } = await mount({ autoShow: true, items: [] });
  expect(root.querySelector('h2')?.textContent).toBe('No items');
  state.items = ['record'];
  await state.updateComplete;
  expect(root.querySelector('section')).toBeNull();
  Object.assign(state, { items: { length: 5 } });
  await state.updateComplete;
  expect(root.querySelector('section')).not.toBeNull();
});

test('EMPT-A04-F02 binds by id and removes a stale binding on switch', async () => {
  const list = document.createElement('ul');
  list.id = 'bound-list';
  document.body.append(list);
  const { root, state } = await mount({ for: list.id, title: 'Bound list' });
  list.dispatchEvent(
    new CustomEvent('war-empty-state-data', { detail: { items: [1] } }),
  );
  await state.updateComplete;
  expect(root.querySelector('section')).toBeNull();
  state.for = 'missing-list';
  await state.updateComplete;
  list.dispatchEvent(
    new CustomEvent('war-empty-state-data', { detail: { items: [1] } }),
  );
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Bound list');
});

test('EMPT-A04-F03 applies state precedence and suppresses empty copy while loading', async () => {
  const { root, state } = await mount({
    state: 'error',
    items: [1],
    autoShow: true,
  });
  expect(root.querySelector('h2')?.textContent).toBe('Something went wrong');
  state.loading = true;
  await state.updateComplete;
  expect(root.querySelector('h2')).toBeNull();
  expect(root.querySelector('section')?.getAttribute('aria-busy')).toBe('true');
  state.loading = false;
  state.setAttribute('state', 'unknown');
  await state.updateComplete;
  expect(root.querySelector('section')).toBeNull();
});

test('EMPT-A04-F04 picks filter-aware copy only when the view is empty', async () => {
  const { root, state } = await mount({
    filtered: true,
    autoShow: true,
    items: [],
  });
  expect(root.querySelector('h2')?.textContent).toBe('No results');
  state.items = ['found'];
  await state.updateComplete;
  expect(root.querySelector('section')).toBeNull();
});

test('EMPT-A04-F05 reads only the selected audience entry', async () => {
  const { root, state } = await mount({
    audience: 'admin',
    audiencePresets: { admin: { title: 'Admin view' } },
    type: 'first-use',
  });
  expect(root.querySelector('h2')?.textContent).toBe('Admin view');
  state.audience = 'constructor';
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Welcome');
});

test('EMPT-A04-F06 switches context without carrying stale text', async () => {
  const { root, state } = await mount({
    type: 'first-use',
    context: 'archive',
  });
  state.registerPreset('archive', { title: 'Nothing archived' });
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Nothing archived');
  state.context = 'unknown';
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Welcome');
});

test('EMPT-A04-F07 allows scoped preset replacement and explicit override', async () => {
  const { root, state } = await mount({ context: 'workspace' });
  state.registerPreset('workspace', { title: 'Workspace' });
  state.registerPreset('workspace', { title: 'New workspace' });
  state.registerPreset('', { title: 'Invalid' });
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('New workspace');
  state.title = 'Override';
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Override');
});

test('EMPT-A04-F08 exposes default copy and independent heading and body slots', async () => {
  const { root, state } = await mount({
    title: 'Fallback',
    description: 'Default body',
  });
  const title = document.createElement('h2');
  title.slot = 'title';
  title.textContent = 'Custom heading';
  state.append(title);
  expect(
    root.querySelector<HTMLSlotElement>('slot[name=title]')?.assignedElements(),
  ).toEqual([title]);
  expect(
    root.querySelector<HTMLSlotElement>('slot[name=body]')?.assignedElements(),
  ).toEqual([]);
  expect(root.querySelector('[part=description]')?.textContent).toBe(
    'Default body',
  );
});

test('EMPT-A04-F09 resets the active persistence key without affecting another tip', async () => {
  const a = await mount({ persistKey: 'one', dismissible: true });
  const b = await mount({ persistKey: 'two', dismissible: true });
  a.root.querySelector('button')?.click();
  b.root.querySelector('button')?.click();
  await a.state.updateComplete;
  await b.state.updateComplete;
  a.state.resetDismissal();
  await a.state.updateComplete;
  expect(a.root.querySelector('section')).not.toBeNull();
  expect(b.root.querySelector('section')).toBeNull();
  b.state.resetDismissal();
});

test('EMPT-A04-F10 exposes the print choice and normalizes invalid values', async () => {
  const { state, root } = await mount({
    printMode: 'message',
    title: 'Printed title',
  });
  expect(state.getAttribute('print-mode')).toBe('message');
  expect(root.querySelector('h2')?.textContent).toBe('Printed title');
  state.setAttribute('print-mode', 'invalid');
  await state.updateComplete;
  expect(state.hasAttribute('print-mode')).toBe(false);
});

test('EMPT-A04-F11 emits visibility changes after rendering', async () => {
  const { state, root } = await mount({ title: 'Visibility' });
  const hide = vi.fn(() => expect(root.querySelector('section')).toBeNull());
  const show = vi.fn(() =>
    expect(root.querySelector('section')).not.toBeNull(),
  );
  state.addEventListener('war-hide', hide);
  state.addEventListener('war-show', show);
  state.hide();
  state.hide();
  await state.updateComplete;
  state.show();
  await state.updateComplete;
  expect(hide).toHaveBeenCalledTimes(1);
  expect(show).toHaveBeenCalledTimes(1);
});

test('EMPT-A04-F12 emits plain interaction data after the full action', async () => {
  const { root, state } = await mount({
    type: 'first-use',
    actionContext: { private: true },
  });
  const order: string[] = [];
  state.addEventListener('war-action', () => order.push('action'));
  state.addEventListener('war-interaction', (event) => {
    order.push('interaction');
    expect(event).toBeInstanceOf(CustomEvent);
    expect((event as CustomEvent<unknown>).detail).toEqual({
      action: 'create',
      source: 'user',
    });
  });
  root.querySelector('button')?.click();
  expect(order).toEqual(['action', 'interaction']);
});

test('EMPT-A06-F01 exposes stable token names and allows an independent host override', async () => {
  const { state, root } = await mount({ title: 'Theme tokens' });
  const token = warEmptyStateTokens.gap;
  expect(token).toBe('--war-empty-state-gap');
  state.style.setProperty(token, '1rem');
  expect(state.style.getPropertyValue(token)).toBe('1rem');
  expect(root.querySelector('h2')?.textContent).toBe('Theme tokens');
});

test.each([
  ['EMPT-A06-F02', 'theme', 'dark'],
  ['EMPT-A06-F03', 'theme', 'high-contrast'],
  ['EMPT-A06-F04', 'density', 'spacious'],
  ['EMPT-A06-F08', 'palette', 'diverging'],
  ['EMPT-A06-F09', 'font-scale', 'large'],
] as const)(
  '%s normalizes %s and preserves action reachability',
  async (_id, name, value) => {
    const { root, state } = await mount({ type: 'first-use' });
    state.setAttribute(name, value);
    await state.updateComplete;
    expect(state.getAttribute(name)).toBe(value);
    expect(root.querySelector('button')?.tabIndex).toBe(0);
    state.setAttribute(name, 'unknown');
    await state.updateComplete;
    expect(state.hasAttribute(name)).toBe(false);
  },
);

test('EMPT-A06-F05 exposes stable parts for external styling', async () => {
  const { root } = await mount({
    title: 'Part title',
    description: 'Part description',
  });
  for (const name of ['illustration', 'title', 'description', 'action']) {
    expect(root.querySelector(`[part~="${name}"]`)).not.toBeNull();
  }
});

test('EMPT-A06-F06 reflects visible state transitions', async () => {
  const { state } = await mount({ loading: true });
  expect(state.dataset.state).toBe('loading');
  state.loading = false;
  await state.updateComplete;
  expect(state.dataset.state).toBe('empty');
  state.hide();
  await state.updateComplete;
  expect(state.dataset.state).toBe('hidden');
});

test('EMPT-A06-F10 preserves defaults while exposing custom content slots', async () => {
  const { root, state } = await mount({ type: 'first-use' });
  const body = document.createElement('p');
  body.slot = 'empty';
  state.append(body);
  expect(
    root.querySelector<HTMLSlotElement>('slot[name=empty]')?.assignedElements(),
  ).toEqual([body]);
  expect(root.querySelector('slot[name=tooltip]')).not.toBeNull();
  expect(root.querySelector('h2')?.textContent).toBe('Welcome');
});

test('EMPT-A05-F01 names the region from hidden references and updates its linked description', async () => {
  const label = document.createElement('span');
  label.id = 'empty-name';
  label.hidden = true;
  label.textContent = 'Project onboarding';
  document.body.append(label);
  const state = new WarEmptyState();
  state.type = 'first-use';
  state.ariaLabel = 'Fallback label';
  state.setAttribute('aria-labelledby', label.id);
  state.setAttribute('aria-describedby', label.id);
  document.body.append(state);
  await state.updateComplete;
  const region = state.shadowRoot!.querySelector('[role=region]')!;
  expect(region.getAttribute('aria-label')).toBe('Project onboarding');
  const linked = state.shadowRoot!.getElementById(
    region.getAttribute('aria-describedby')!,
  );
  expect(linked?.textContent).toContain('Create item');
  expect(linked?.textContent).toContain('Project onboarding');
  label.textContent = 'Updated label';
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(region.getAttribute('aria-label')).toBe('Updated label');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    const unlabeled = await mount();
    expect(
      unlabeled.root.querySelector('[role=region]')?.getAttribute('aria-label'),
    ).toBe('Empty state');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('requires a title'),
    );
  } finally {
    warn.mockRestore();
  }
});

test('EMPT-A05-F02 publishes native keys and leaves browser shortcuts and IME input alone', async () => {
  const { state, root } = await mount({
    type: 'first-use',
    tooltip: 'Help text',
  });
  const trigger = root.querySelector<HTMLButtonElement>(
    '[aria-describedby=empty-state-tooltip]',
  )!;
  trigger.focus();
  await state.updateComplete;
  expect(Object.keys(state.keymap)).toEqual([
    'Tab',
    'Enter',
    'Space',
    'Escape',
  ]);
  for (const init of [
    { key: 'Tab' },
    { key: 'Escape', ctrlKey: true },
    { key: 'Escape', isComposing: true },
  ]) {
    const event = new KeyboardEvent('keydown', {
      ...init,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    trigger.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  }
  expect(root.querySelector<HTMLElement>('[role=tooltip]')?.hidden).toBe(false);
});

test('EMPT-A05-F03 recovers focus from removed and disabled controls', async () => {
  const { state, root } = await mount({ type: 'first-use' });
  const before = document.createElement('button');
  state.before(before);
  before.focus();
  root.querySelector('button')?.focus();
  state.type = 'completed';
  await state.updateComplete;
  const section = root.querySelector('section');
  expect(root.activeElement).toBe(section);
  expect(section?.tabIndex).toBe(-1);
  state.hide();
  await state.updateComplete;
  expect(document.activeElement).toBe(before);
  state.show();
  state.type = 'first-use';
  state.createDenied = 'disable';
  await state.updateComplete;
  root.querySelector('button')?.focus();
  state.canCreate = false;
  await state.updateComplete;
  expect(root.activeElement).toBe(root.querySelector('section'));
  before.focus();
  state.focus();
  expect(root.activeElement).toBe(root.querySelector('section'));
});

test('EMPT-A05-F04 coalesces changes, supports brief and detailed output, and clears muted output', async () => {
  vi.useFakeTimers();
  try {
    const { state, root } = await mount({
      type: 'first-use',
      announceLevel: 'detailed',
    });
    const events = vi.fn();
    state.addEventListener('war-announce', events);
    state.title = 'Intermediate update';
    await state.updateComplete;
    state.title = 'Latest update';
    state.description = 'New supporting text';
    await state.updateComplete;
    await vi.advanceTimersByTimeAsync(120);
    expect(root.querySelectorAll('[aria-live=polite]')).toHaveLength(1);
    expect(events).toHaveBeenCalledTimes(1);
    expect(root.querySelector('[aria-live=polite]')?.textContent).toBe(
      'Message changed to Latest update. Supporting text changed.',
    );
    state.announceLevel = 'brief';
    state.title = 'Brief update';
    state.description = 'New brief supporting text';
    await state.updateComplete;
    await vi.advanceTimersByTimeAsync(120);
    expect(root.querySelector('[aria-live=polite]')?.textContent).toBe(
      'Message changed to Brief update.',
    );
    state.announceLevel = 'off';
    state.announce('Discarded');
    await state.updateComplete;
    await vi.advanceTimersByTimeAsync(120);
    expect(events).toHaveBeenCalledTimes(2);
    expect(root.querySelector('[aria-live=polite]')?.textContent).toBe('');
  } finally {
    vi.useRealTimers();
  }
});

test('EMPT-A05-F05 describes the current illustration, copy and custom actions at every visibility', async () => {
  const state = new WarEmptyState();
  state.type = 'first-use';
  const image = document.createElement('img');
  image.slot = 'image';
  image.alt = 'An empty folder';
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Add a file';
  state.append(image, action);
  document.body.append(state);
  await state.updateComplete;
  expect(state.describe()).toContain('Create your first item');
  expect(state.describe()).toContain('Illustration: An empty folder');
  expect(state.describe()).toContain('Actions: Add a file');
  expect(state.describe()).not.toContain('Create item');
  const alternative = state.shadowRoot!.getElementById('text-alternative')!;
  expect(alternative.hidden).toBe(true);
  for (const mode of ['visible', 'assistive'] as const) {
    state.textAlternative = mode;
    await state.updateComplete;
    expect(alternative.hidden).toBe(false);
    expect(alternative.textContent).toBe(state.describe());
  }
});

test('EMPT-A05-F06 exposes names, positions and the selected suggestion', async () => {
  const { state, root } = await mount({
    type: 'no-results',
    suggestions: ['All items', '', 'Active items'],
  });
  const items = root.querySelectorAll(
    '[aria-label=Suggestions] [role=listitem]',
  );
  expect(items).toHaveLength(2);
  expect(items[1]?.getAttribute('aria-posinset')).toBe('2');
  expect(items[1]?.getAttribute('aria-setsize')).toBe('2');
  items[1]?.querySelector('button')?.click();
  await state.updateComplete;
  expect(items[1]?.querySelector('[aria-current=true]')?.textContent).toContain(
    'Active items',
  );
  state.suggestions = ['Active items'];
  await state.updateComplete;
  const selected = root.querySelector('[aria-current=true]')?.closest('li');
  expect(selected?.getAttribute('aria-posinset')).toBe('1');
  expect(selected?.getAttribute('aria-setsize')).toBe('1');
});

test('EMPT-A05-F07 labels file import and exposes its pointer-free instructions', async () => {
  const { state, root } = await mount({
    type: 'first-use',
    importEnabled: true,
  });
  const input = root.querySelector<HTMLInputElement>('input[type=file]')!;
  expect(input.closest('label')?.textContent).toContain('Import files');
  expect(
    root.getElementById(input.getAttribute('aria-describedby')!)?.textContent,
  ).toBe(state.keyboardAlternatives.import);
  input.focus();
  expect(root.activeElement).toBe(input);
});

test('EMPT-A05-F08 shows descriptions on focus and hover and dismisses them using Escape', async () => {
  const { state, root } = await mount({
    type: 'first-use',
    tooltip: 'Project help',
  });
  const trigger = root.querySelector<HTMLButtonElement>(
    '[aria-describedby=empty-state-tooltip]',
  )!;
  const tooltip = root.querySelector<HTMLElement>('[role=tooltip]')!;
  const container = trigger.parentElement!;
  expect(tooltip.hidden).toBe(true);
  trigger.focus();
  await state.updateComplete;
  expect(tooltip.hidden).toBe(false);
  const escape = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  trigger.dispatchEvent(escape);
  await state.updateComplete;
  expect(tooltip.hidden).toBe(true);
  expect(escape.defaultPrevented).toBe(true);
  expect(root.activeElement).toBe(trigger);
  container.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  trigger.blur();
  await state.updateComplete;
  expect(tooltip.hidden).toBe(false);
  container.dispatchEvent(
    new PointerEvent('pointerleave', { pointerType: 'mouse' }),
  );
  await state.updateComplete;
  expect(tooltip.hidden).toBe(true);
});

test('EMPT-A05-F09 preserves focus, borders and a text selection marker in forced colours', async () => {
  const { state, root } = await mount({
    type: 'no-results',
    suggestions: ['All results'],
  });
  const css = WarEmptyState.styles
    .map((sheet) => ('cssText' in sheet ? sheet.cssText : ''))
    .join('');
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain('outline-color: Highlight');
  expect(css).toContain('border: 1px solid ButtonText');
  root.querySelector<HTMLButtonElement>('li button')?.click();
  await state.updateComplete;
  expect(root.querySelector('[aria-current=true]')?.textContent).toContain(
    '(selected)',
  );
});

test('EMPT-A05-F10 respects reduced motion and reflects manual overrides', async () => {
  const { state, root } = await mount({ type: 'first-use', transition: true });
  const css = WarEmptyState.styles
    .map((sheet) => ('cssText' in sheet ? sheet.cssText : ''))
    .join('');
  expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  expect(css).toContain(":not([motion='full'])");
  state.motion = 'reduce';
  await state.updateComplete;
  expect(state.getAttribute('motion')).toBe('reduce');
  expect(root.querySelector('h2')?.textContent).toBe('Welcome');
});

test('EMPT-A05-F11 provides large targets and a narrow single-column layout', async () => {
  const { state, root } = await mount({
    type: 'first-use',
    layout: 'horizontal',
    size: 'xs',
  });
  const css = WarEmptyState.styles
    .map((sheet) => ('cssText' in sheet ? sheet.cssText : ''))
    .join('');
  expect(css).toContain('min-block-size: 44px');
  expect(css).toContain('@container (max-width: 20rem)');
  expect(css).toContain('overflow-wrap: anywhere');
  expect(root.querySelector('button')?.textContent).toContain('Create item');
  state.touchTargets = false;
  await state.updateComplete;
  expect(state.getAttribute('touch-targets')).toBe('false');
});

test('EMPT-A05-F12 exposes a concise on-demand summary even when muted', async () => {
  const { state } = await mount({ type: 'first-use', announceLevel: 'off' });
  expect(state.describeChanges()).toBe('No changes.');
  state.type = 'completed';
  await state.updateComplete;
  expect(state.changeSummary).toBe(
    'Message changed to All done. Supporting text changed. Available actions changed.',
  );
  expect(state.describeChanges()).toBe(state.changeSummary);
});

test('EMPT-A07-F01 derives and overrides writing direction', async () => {
  const { root, state } = await mount({
    locale: 'ar-EG',
    dir: 'auto',
    layout: 'horizontal',
  });
  expect(root.querySelector('section')?.dir).toBe('rtl');
  state.dir = 'ltr';
  await state.updateComplete;
  expect(root.querySelector('section')?.dir).toBe('ltr');
});

test('EMPT-A07-F02 localizes presets, actions and loading copy with safe fallback', async () => {
  const { root, state } = await mount({ type: 'first-use', locale: 'es' });
  expect(root.querySelector('h2')?.textContent).toContain('bienvenida');
  expect(root.querySelector('button')?.textContent).toContain('Crear elemento');
  state.setMessages({ welcome: 'Título propio' });
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Título propio');
  state.loading = true;
  await state.updateComplete;
  expect(root.querySelector('[role=status]')?.textContent).toContain(
    'Cargando',
  );
});

test('EMPT-A07-F03 uses locale options for formatted metrics and falls back safely', async () => {
  const { root, state } = await mount({ locale: 'de-DE', metric: 1234.5 });
  expect(root.querySelector('[part=metric]')?.textContent).toBe('1.234,5');
  state.numberFormat = { notation: 'compact' };
  state.locale = 'en';
  await state.updateComplete;
  expect(root.querySelector('[part=metric]')?.textContent).toBe('1.2K');
  state.numberFormat = { currency: 'invalid', style: 'currency' };
  await state.updateComplete;
  expect(root.querySelector('[part=metric]')?.textContent).toBe('1,234.5');
});

test('EMPT-A07-F04 formats the same timestamp in different zones and supports invalid-zone fallback', async () => {
  const { root, state } = await mount({
    type: 'coming-soon',
    date: '2027-01-15T00:00:00Z',
    locale: 'en',
    timeZone: 'America/Bogota',
  });
  expect(root.querySelector('time')?.textContent).toContain('January 14');
  state.timeZone = 'Asia/Tokyo';
  await state.updateComplete;
  expect(root.querySelector('time')?.textContent).toContain('January 15');
  state.timeZone = 'invalid';
  await state.updateComplete;
  expect(root.querySelector('time')?.textContent).toContain('2027');
});

test('EMPT-A07-F05 abbreviates mixed text by grapheme without mutating it', async () => {
  const query = '👩‍💻1234 فاتورة';
  const { root, state } = await mount({
    type: 'no-results',
    query,
    abbreviate: 5,
  });
  const label = root.querySelector('bdi');
  expect(label?.textContent).toContain('👩‍💻');
  expect(label?.textContent).toContain('…');
  expect(label?.title).toBe(query);
  expect(state.query).toBe(query);
  state.bidi = false;
  await state.updateComplete;
  expect(root.querySelector('bdi')).toBeNull();
});

test('EMPT-A07-F06 normalizes mixed digits and formats them in the selected numbering system', async () => {
  const { root, state } = await mount({
    type: 'no-results',
    numberingSystem: 'deva',
  });
  state.setAttribute('filter-count', '1٢३');
  await state.updateComplete;
  expect(state.filterCount).toBe(123);
  expect(root.querySelector('button')?.textContent).toContain('१२३');
  state.setAttribute('filter-count', 'bad');
  await state.updateComplete;
  expect(state.filterCount).toBe(0);
});

test('EMPT-A07-F07 supports plural rules and a safe invalid-template fallback', async () => {
  const { root, state } = await mount({ type: 'no-results', filterCount: 1 });
  state.setMessages({
    clearCount: {
      type: 'plural',
      argument: 'count',
      variants: { one: 'Reset # filter', other: 'Reset # filters' },
    },
  });
  await state.updateComplete;
  expect(root.querySelector('button')?.textContent).toContain('Reset 1 filter');
  state.filterCount = 3;
  await state.updateComplete;
  expect(root.querySelector('button')?.textContent).toContain(
    'Reset 3 filters',
  );
  state.setMessages({
    clearCount: { type: 'plural', argument: 'count', variants: {} },
  });
  await state.updateComplete;
  expect(root.querySelector('button')?.textContent).toContain(
    'Clear filters (3)',
  );
});

test('EMPT-A07-F08 updates locale without replacing the focused action', async () => {
  const { root, state } = await mount({ type: 'first-use', locale: 'en' });
  const event = vi.fn();
  state.addEventListener('war-localechange', event);
  const button = root.querySelector('button');
  button?.focus();
  state.locale = 'es-CO';
  await state.updateComplete;
  expect(root.querySelector('button')).toBe(button);
  expect(root.activeElement).toBe(button);
  expect(event).toHaveBeenCalledOnce();
  expect(root.querySelector('section')?.lang).toBe('es-CO');
});

test('EMPT-A07-F09 formats currencies and units without changing the metric', async () => {
  const { root, state } = await mount({
    locale: 'en-US',
    metric: 12,
    currency: 'USD',
  });
  expect(root.querySelector('[part=metric]')?.textContent).toBe('$12.00');
  state.currency = undefined;
  state.unit = 'kilometer';
  await state.updateComplete;
  expect(root.querySelector('[part=metric]')?.textContent).toContain('12 km');
  expect(state.metric).toBe(12);
});

test('EMPT-A07-F10 uses locale sorting without changing host order', async () => {
  const input = ['Örebro', 'Åre', 'Zebra'];
  const { root, state } = await mount({
    suggestions: input,
    collator: {},
    locale: 'sv',
  });
  expect(
    [...root.querySelectorAll('li')].map((el) => el.textContent?.trim()),
  ).toEqual(['Zebra', 'Åre', 'Örebro']);
  state.locale = 'en';
  await state.updateComplete;
  expect(root.querySelector('li')?.textContent).toContain('Åre');
  expect(input[0]).toBe('Örebro');
});

test('EMPT-A07-F11 pseudo-locale stretches and mirrors the built-in copy', async () => {
  const { root, state } = await mount({
    type: 'first-use',
    pseudoLocale: true,
  });
  expect(root.querySelector('h2')?.textContent).toBe('［Weelcoomee］');
  expect(root.querySelector('section')?.dir).toBe('rtl');
  state.pseudoLocale = false;
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Welcome');
});

test('EMPT-A07-F12 reflects writing mode and constrains line height', async () => {
  const { root, state } = await mount({
    title: '表示する項目がありません',
    writingMode: 'vertical-rl',
    lineHeight: 10,
  });
  expect(state.getAttribute('writing-mode')).toBe('vertical-rl');
  expect(root.querySelector('h2')?.textContent).toBe(state.title);
  expect(
    root
      .querySelector('section')
      ?.style.getPropertyValue('--war-empty-state-line-height'),
  ).toBe('3');
  state.setAttribute('writing-mode', 'invalid');
  await state.updateComplete;
  expect(state.hasAttribute('writing-mode')).toBe(false);
});

const hex = (digits: string): string => ['#', digits].join('');

test('EMPT-A06-F07 builds a theme from a few brand values and checks contrast', async () => {
  const { createTheme, contrastRatio } = await import('./theming.js');
  const theme = createTheme({ color: hex('2563eb'), radius: '1rem', font: 'Inter, sans-serif' });
  expect(theme.tokens['--war-empty-state-radius']).toBe('1rem');
  expect(theme.tokens['--war-empty-state-font-family']).toBe('Inter, sans-serif');
  expect(Object.keys(theme.tokens).every((n) => n.startsWith('--war-empty-state-'))).toBe(true);
  expect(theme.css).toContain('--war-empty-state-background');
  const text = theme.contrast.find((c) => c.pair === 'text on background');
  expect(text?.ratio).toBe(contrastRatio(text?.foreground ?? '', text?.background ?? ''));
  expect(text?.passes).toBe(true);
  // Very light and dark brands still yield readable text and art.
  for (const color of [hex('fde047'), hex('ffffff'), hex('0f172a'), hex('000')])
    expect(createTheme({ color }).contrast.find((c) => c.pair.startsWith('text'))?.passes).toBe(true);
  // Invalid colour is flagged, never thrown.
  expect(createTheme({ color: 'nope' }).failing).toContain('brand');
  // Unsafe values are dropped.
  expect(createTheme({ color: hex('fff'), radius: '1px;}body{x:y' }).tokens['--war-empty-state-radius']).toBe('0.5rem');
});

test('EMPT-A06-F11 resolves the nearest theme, across shadow roots and portals', async () => {
  const { provideTheme, resolveScopedTheme } = await import('./theming.js');
  const outer = document.createElement('div');
  const inner = document.createElement('div');
  provideTheme(outer, 'dark');
  outer.append(inner);
  const { state } = await mount({ type: 'first-use' });
  inner.append(state);
  document.body.append(outer);
  expect(state.resolvedTheme).toBe('dark');
  provideTheme(inner, 'light');
  expect(state.resolvedTheme).toBe('light');
  state.theme = 'high-contrast';
  await state.updateComplete;
  expect(state.dataset.resolvedTheme).toBe('high-contrast');
  // No global side effects.
  expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  provideTheme(inner, 'bogus');
  expect(inner.hasAttribute('data-theme')).toBe(false);
  // Shadow host region.
  const host = document.createElement('div');
  provideTheme(host, 'dark');
  const shadow = host.attachShadow({ mode: 'open' });
  const part = document.createElement('div');
  shadow.append(part);
  document.body.append(host);
  expect(resolveScopedTheme(part)).toBe('dark');
  // Portalled part inherits from its owner.
  state.id = 'owner-es';
  state.removeAttribute('theme');
  state.theme = undefined;
  provideTheme(inner, 'light');
  const portal = document.createElement('div');
  portal.setAttribute('data-theme-owner', 'owner-es');
  document.body.append(portal);
  expect(resolveScopedTheme(portal)).toBe('light');
});

test('EMPT-A06-F12 exports every token with contrast data and applies tokens without inline styles', async () => {
  const { exportTokens, createTheme, applyTokens, warEmptyStateTokenDefaults } = await import('./theming.js');
  const plain = exportTokens();
  for (const name of Object.keys(warEmptyStateTokenDefaults)) expect(plain.text).toContain(`${name}:`);
  const theme = createTheme({ color: hex('d946ef') });
  const themed = exportTokens(theme);
  expect(themed.text).toContain('/* text on background');
  expect(themed.tokens['--war-empty-state-radius']).toBe('0.5rem');
  const before = document.adoptedStyleSheets.length;
  const remove = applyTokens(document, theme.tokens, { nonce: 'abc' });
  const usedSheet = document.adoptedStyleSheets.length > before;
  const style = document.head.querySelector('style');
  expect(usedSheet || style?.nonce === 'abc' || style?.getAttribute('nonce') === 'abc').toBe(true);
  remove();
  expect(document.adoptedStyleSheets.length).toBe(before);
  // Works on a shadow root (isolated context).
  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  applyTokens(shadow, theme.tokens, { nonce: 'n' })();
});
