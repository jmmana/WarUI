import { afterEach, expect, test, vi } from 'vitest';
import {
  WarEmptyState,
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
  expect(root.querySelector('[role=status]')?.textContent).toBe('Loading…');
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
