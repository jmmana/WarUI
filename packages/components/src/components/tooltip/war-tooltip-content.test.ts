import { afterEach, expect, test, vi } from 'vitest';
import { WarTooltip } from './war-tooltip.js';
import './full.js'; // positions are read right after opening

async function create(options: Partial<WarTooltip> = {}) {
  const tooltip = new WarTooltip();
  Object.assign(tooltip, options);
  const trigger = document.createElement('button');
  trigger.textContent = 'Details';
  tooltip.append(trigger);
  document.body.append(tooltip);
  await tooltip.updateComplete;
  const panel =
    tooltip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  return { tooltip, trigger, panel };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('TOOL-A03-F01 renders plain text as text and wraps long words safely', async () => {
  const { tooltip, panel } = await create({
    content: '<img src=x> verylongword'.repeat(8),
  });
  expect(panel.querySelector('[data-text]')?.textContent).toContain(
    '<img src=x>',
  );
  expect(panel.querySelector('[data-text] img')).toBeNull();
  expect(getComputedStyle(panel).overflowWrap).toBe('anywhere');
  tooltip.content = '';
  await tooltip.updateComplete;
});

test('TOOL-A03-F02 shows optional title and body as separate readable parts', async () => {
  const { panel } = await create({
    title: 'Deployment',
    content: 'Production is ready.',
  });
  expect(panel.querySelector('[data-title]')?.textContent).toBe('Deployment');
  expect(panel.querySelector('[data-text]')?.textContent).toBe(
    'Production is ready.',
  );
  expect(panel.getAttribute('role')).toBe('tooltip');
});

test('TOOL-A03-F03 adapts mod shortcut hints to the current platform', async () => {
  const { panel } = await create({ shortcut: 'mod+shift+s' });
  expect(panel.querySelector('[data-shortcut]')?.textContent).toMatch(
    /^(⌘|Ctrl) \+ Shift \+ S$/,
  );
});

test('TOOL-A03-F04 gives status types a label and icon beyond colour', async () => {
  const { panel } = await create({ type: 'warning' });
  expect(panel.getAttribute('data-type')).toBe('warning');
  expect(panel.querySelector('[data-title]')?.textContent).toBe('Warning');
  expect(panel.querySelector('[data-icon]')?.textContent).toBe('!');
});

test('TOOL-A03-F05 projects rich slotted content into the tip', async () => {
  const { tooltip } = await create();
  const rich = document.createElement('strong');
  rich.slot = 'content';
  rich.textContent = 'Rich detail';
  tooltip.append(rich);
  await tooltip.updateComplete;
  expect(rich.slot).toBe('content');
  const descriptionId = tooltip
    .querySelector('button')
    ?.getAttribute('aria-describedby')
    ?.split(' ')
    .find((id) => id.startsWith('war-tooltip-description-'));
  expect(document.getElementById(descriptionId ?? '')?.textContent).toContain(
    'Rich detail',
  );
});

test('TOOL-A03-F06 interactive tips expose a nonmodal dialog and focus path', async () => {
  const { tooltip, trigger, panel } = await create({
    interactive: true,
    trigger: 'manual',
  });
  const link = document.createElement('a');
  link.href = '#help';
  link.slot = 'content';
  link.textContent = 'Learn more';
  tooltip.append(link);
  await tooltip.updateComplete;
  tooltip.show();
  await tooltip.updateComplete;
  await Promise.resolve();
  expect(panel.getAttribute('role')).toBe('dialog');
  expect(document.activeElement).toBe(link);
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  expect(document.activeElement).toBe(trigger);
  expect(tooltip.open).toBe(false);
});

test('TOOL-A03-F07 lazily renders media with an accessible alternative', async () => {
  const { panel } = await create({
    image: 'https://example.test/preview.png',
    imageAlt: 'Chart preview',
  });
  const image = panel.querySelector<HTMLImageElement>('[data-image]')!;
  expect(image.loading).toBe('lazy');
  expect(image.alt).toBe('Chart preview');
  expect(image.hidden).toBe(false);
});

test('TOOL-A03-F08 loads async content, caches success and retries failures', async () => {
  const { tooltip, panel } = await create({ cache: true });
  const loader = vi
    .fn<(signal: AbortSignal) => Promise<string>>()
    .mockResolvedValue('Loaded user details');
  await tooltip.loadContent(loader);
  await tooltip.updateComplete;
  expect(panel.textContent).toContain('Loaded user details');
  await tooltip.loadContent(loader);
  expect(loader).toHaveBeenCalledTimes(1);

  const retry = vi
    .fn<(signal: AbortSignal) => Promise<string>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce('Recovered');
  expect(await tooltip.loadContent(retry)).toBe('');
  expect(panel.querySelector('[data-error]')?.textContent).toBe('offline');
  expect(await tooltip.retry()).toBe(true);
  await tooltip.updateComplete;
  expect(panel.textContent).toContain('Recovered');
});

test('TOOL-A03-F09 clamps long text and exposes show-more state', async () => {
  const { panel } = await create({
    content: 'A long description',
    maxLines: 2,
    showMore: true,
  });
  const content = panel.querySelector<HTMLElement>('[data-content]')!;
  const more = panel.querySelector<HTMLButtonElement>('[data-more]')!;
  expect(content.hasAttribute('data-clamped')).toBe(true);
  expect(more.hidden).toBe(false);
  more.click();
  expect(more.getAttribute('aria-expanded')).toBe('true');
  expect(content.hasAttribute('data-clamped')).toBe(false);
});

test('TOOL-A03-F10 formats numbers, currency, locale and units consistently', async () => {
  const { panel } = await create({
    value: 1234.5,
    format: 'currency',
    currency: 'USD',
    locale: 'en-US',
    unit: 'per month',
  });
  expect(panel.querySelector('[data-text]')?.textContent).toContain(
    '$1,234.50',
  );
  expect(panel.querySelector('[data-text]')?.textContent).toContain(
    'per month',
  );
});

test('TOOL-A03-F11 dispatches labelled action details for slotted buttons', async () => {
  const { tooltip, panel } = await create({ interactive: true });
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Copy ID';
  tooltip.append(action);
  await tooltip.updateComplete;
  const seen = vi.fn();
  tooltip.addEventListener('war-action', seen);
  action.click();
  expect(seen).toHaveBeenCalledOnce();
  const actionEvent = seen.mock.calls[0]?.[0] as
    | CustomEvent<{ label: string }>
    | undefined;
  expect(actionEvent?.detail.label).toBe('Copy ID');
  expect(panel.querySelector('[data-state]')?.textContent).toBe(
    'Copy ID activated.',
  );
  expect(panel.getAttribute('role')).toBe('dialog');
});

test('TOOL-A03-F12 applies exact-match data rules with content fallback', async () => {
  const { tooltip, panel } = await create({
    content: 'General help',
    rules: '[{"key":"role","value":"admin","content":"Admin help"}]',
    context: { role: 'admin' },
  });
  expect(panel.querySelector('[data-text]')?.textContent).toBe('Admin help');
  tooltip.context = { role: 'member' };
  await tooltip.updateComplete;
  expect(panel.querySelector('[data-text]')?.textContent).toBe('General help');
});
