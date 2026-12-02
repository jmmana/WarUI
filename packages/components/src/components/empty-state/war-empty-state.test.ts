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
  state.setAttribute('for', 'invalid');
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
