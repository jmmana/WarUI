import { afterEach, expect, test, vi } from 'vitest';
import { tooltipTesting } from './tooltip-testing.js';
import type { WarTooltipPositionDetail } from './tooltip-integration.js';
import { WarTooltip } from './war-tooltip.js';
import { WarTooltipProvider } from './war-tooltip-provider.js';
import './full.js'; // positions are read right after opening

vi.mock('@floating-ui/dom', () => ({
  autoUpdate: (_reference: unknown, _panel: unknown, refresh: () => void) => {
    refresh();
    return () => undefined;
  },
  computePosition: (
    reference: { getBoundingClientRect(): DOMRect },
    _panel: HTMLElement,
    options: { placement: string },
  ) => {
    const { x, y } = reference.getBoundingClientRect();
    return Promise.resolve({
      x,
      y,
      placement: options.placement,
      middlewareData: {},
    });
  },
  flip: () => ({ name: 'flip' }),
  offset: () => ({ name: 'offset' }),
  shift: () => ({ name: 'shift' }),
  size: () => ({ name: 'size' }),
  platform: {},
}));

const panel = (tip: WarTooltip) =>
  tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;

async function add(
  options: Partial<WarTooltip> = {},
  mount: HTMLElement = document.body,
  trigger: HTMLElement | null = document.createElement('button'),
) {
  const tip = new WarTooltip();
  Object.assign(tip, { content: 'Report details' }, options);
  if (trigger) tip.append(trigger);
  mount.append(tip);
  await tip.updateComplete;
  return { tip, trigger: trigger! };
}

function description(target: HTMLElement): string | null | undefined {
  const id = target.getAttribute('aria-describedby')?.split(' ').at(-1);
  return id ? document.getElementById(id)?.textContent : undefined;
}

function cell(root: HTMLElement, content: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = button.dataset.tooltip = content;
  root.append(button);
  return button;
}

async function settled() {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('TOOL-A05-F01 applies live nearest-provider defaults and explicit overrides', async () => {
  vi.useFakeTimers();
  const outer = new WarTooltipProvider();
  const inner = new WarTooltipProvider();
  outer.defaults = { openDelay: 40, placement: 'left' };
  inner.defaults = {
    openDelay: 25,
    placement: 'bottom',
    background: 'var(--war-color-surface)',
  };
  document.body.append(outer);
  outer.append(inner);
  const { tip, trigger } = await add({}, inner);
  const { tip: local } = await add({ openDelay: 5, placement: 'right' }, inner);
  expect(tip.openDelay).toBe(25);
  expect(local.openDelay).toBe(5);
  expect(local.placement).toBe('right');
  tooltipTesting.hover(trigger);
  await vi.advanceTimersByTimeAsync(24);
  tooltipTesting.assertOpen(tip, false);
  await vi.advanceTimersByTimeAsync(1);
  tooltipTesting.assertOpen(tip);
  expect(panel(tip).dataset.placement).toBe('bottom');
  expect(panel(tip).style.getPropertyValue('--_tip-provider-background')).toBe(
    'var(--war-color-surface)',
  );
  inner.defaults = { openDelay: 100, placement: 'top' };
  await inner.updateComplete;
  await settled();
  expect(panel(tip).dataset.placement).toBe('top');
  expect(tip.openDelay).toBe(100);
  outer.append(tip);
  await tip.updateComplete;
  expect(tip.placement).toBe('left');
});

test('TOOL-A05-F02 reuses one panel, transfers its description and notices new targets', async () => {
  const root = document.createElement('div');
  document.body.append(root);
  const first = cell(root, 'First row');
  const { tip } = await add(
    { delegate: root, selector: 'button', openDelay: 0 },
    document.body,
    null,
  );
  const initialPanel = panel(tip);
  tooltipTesting.hover(first);
  expect(tip.getState().content).toBe('First row');
  expect(description(first)).toBe('First row');
  const newCell = cell(root, 'Next row');
  tooltipTesting.hover(newCell);
  expect(tip.getState().target).toBe(newCell);
  expect(tip.getState().content).toBe('Next row');
  expect(description(first)).toBeUndefined();
  expect(description(newCell)).toBe('Next row');
  expect(panel(tip)).toBe(initialPanel);
});

test('TOOL-A05-F03 Escape respects dialog closing order and keeps focus on its trigger', async () => {
  const dialog = document.createElement('dialog');
  dialog.open = true;
  document.body.append(dialog);
  const { tip, trigger } = await add({ container: 'local' }, dialog);
  trigger.focus();
  await settled();
  expect(panel(tip).hasAttribute('popover')).toBe(false);
  const dismissal = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  trigger.dispatchEvent(dismissal);
  expect(dismissal.defaultPrevented).toBe(true);
  expect(dialog.open).toBe(true);
  expect(tip.open).toBe(false);
  expect(document.activeElement).toBe(trigger);
  const following = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  trigger.dispatchEvent(following);
  expect(following.defaultPrevented).toBe(false);
});

test('TOOL-A05-F04 chart snaps in rendered pixels and supports keyboard point access', async () => {
  const stage = document.createElement('div');
  stage.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: 10, y: 30, width: 200, height: 100 });
  const key = cell(stage, 'January');
  key.dataset.warTooltipIndex = '0';
  const { tip } = await add(
    {
      pattern: 'chart',
      chartPoints: [
        { x: 0.1, y: 0.4, label: 'January' },
        { x: 0.9, y: 0.1, label: 'February' },
      ],
      chartTemplate: ({ label }) => label + ' sales',
      openDelay: 0,
    },
    document.body,
    stage,
  );
  stage.dispatchEvent(
    new PointerEvent('pointerover', {
      clientX: 200,
      clientY: 32,
      pointerType: 'mouse',
      bubbles: true,
    }),
  );
  tooltipTesting.hover(stage);
  await settled();
  expect(tip.getState().content).toBe('January sales');
  stage.dispatchEvent(
    new PointerEvent('pointermove', {
      clientX: 200,
      clientY: 32,
      pointerType: 'mouse',
      bubbles: true,
    }),
  );
  await settled();
  expect(tip.getState().content).toBe('February sales');
  expect(tip.getState().position).toMatchObject({ x: 190, y: 40 });
  key.focus();
  await settled();
  expect(tip.getState().content).toBe('January sales');
  expect(tip.getState().position).toMatchObject({ x: 30, y: 70 });
});

test('TOOL-A05-F05 table remains accurate with recycled and removed keyboard cells', async () => {
  const root = document.createElement('div');
  document.body.append(root);
  const row = cell(root, 'Row 1');
  const { tip } = await add(
    { pattern: 'table', delegate: root },
    document.body,
    null,
  );
  row.focus();
  expect(tip.getState().content).toBe('Row 1');
  expect(tip.getState().open).toBe(true);
  row.textContent = row.dataset.tooltip = 'Row 200';
  await settled();
  expect(description(row)).toBe('Row 200');
  row.remove();
  await settled();
  expect(tip.getState().open).toBe(false);
  const replacement = cell(root, 'Row 201');
  replacement.focus();
  expect(tip.getState().content).toBe('Row 201');
});

test('TOOL-A05-F06 field help has a labelled keyboard button, description and error variant', async () => {
  const field = document.createElement('input');
  const { tip } = await add(
    { pattern: 'field', content: 'Enter a valid year' },
    document.body,
    field,
  );
  field.focus();
  expect(tip.open).toBe(true);
  expect(description(field)).toBe('Enter a valid year');
  field.setAttribute('aria-invalid', 'true');
  await settled();
  expect(panel(tip).dataset.type).toBe('error');
  const help =
    tip.shadowRoot!.querySelector<HTMLButtonElement>('[part=field-help]')!;
  expect(help.getAttribute('aria-label')).toBe('Show field help');
  help.focus();
  expect(tip.shadowRoot!.activeElement).toBe(help);
  expect(tip.open).toBe(true);
});

test('TOOL-A05-F07 ellipsis checks original overflow and allows multiple lines', async () => {
  const label = document.createElement('button');
  label.textContent = 'A long name for a sidebar report';
  Object.defineProperties(label, {
    clientWidth: { value: 100 },
    scrollWidth: { value: 100 },
    clientHeight: { value: 30 },
    scrollHeight: { configurable: true, value: 30 },
  });
  const { tip } = await add(
    { pattern: 'ellipsis', lines: 2, content: '', openDelay: 0 },
    document.body,
    label,
  );
  tooltipTesting.hover(label);
  expect(tip.open).toBe(false);
  expect(description(label)).toBe(label.textContent);
  expect(
    tip.shadowRoot!.querySelector('[data-ellipsis=multiple]'),
  ).toBeTruthy();
  Object.defineProperty(label, 'scrollHeight', { value: 80 });
  tooltipTesting.hover(label);
  expect(tip.open).toBe(true);
});

test('TOOL-A05-F08 feedback announces the latest action and resets the close timer', async () => {
  vi.useFakeTimers();
  const { tip } = await add({
    pattern: 'feedback',
    content: '',
    feedbackDuration: 300,
  });
  expect(tip.showFeedback()).toBe(true);
  await tip.updateComplete;
  expect(
    tip.shadowRoot!.querySelector('[role=status]')?.textContent?.trim(),
  ).toBe('Copied');
  await vi.advanceTimersByTimeAsync(250);
  tip.showFeedback('Copy failed');
  await tip.updateComplete;
  expect(tip.getState().content).toBe('Copy failed');
  await vi.advanceTimersByTimeAsync(299);
  expect(tip.open).toBe(true);
  await vi.advanceTimersByTimeAsync(1);
  expect(tip.open).toBe(false);
});

test('TOOL-A05-F09 imperative methods are safe before mount and publish typed cancelable lifecycle', async () => {
  const detached = new WarTooltip();
  expect(detached.position()).toBeNull();
  expect(detached.show()).toBe(true);
  expect(detached.getState().requestedOpen).toBe(true);
  detached.hide();
  const { tip, trigger } = await add();
  const observed: string[] = [];
  for (const name of [
    'before-show',
    'show',
    'position',
    'content-change',
    'before-hide',
    'hide',
  ]) {
    tip.addEventListener('war-' + name, () => observed.push(name));
  }
  tip.addEventListener('war-before-show', (event) => event.preventDefault(), {
    once: true,
  });
  expect(tip.show()).toBe(false);
  expect(tip.show()).toBe(true);
  await settled();
  expect(observed).toEqual(['before-show', 'before-show', 'show', 'position']);
  expect(tip.getState().target).toBe(trigger);
  expect(tip.position()).toMatchObject({
    placement: 'top',
  } satisfies Partial<WarTooltipPositionDetail>);
  tip.content = 'Updated details';
  await tip.updateComplete;
  tip.hide();
  await settled();
  expect(observed.slice(-3)).toEqual(['content-change', 'before-hide', 'hide']);
});

test('TOOL-A05-F10 reports plain local interaction counts only after successful opens', async () => {
  const reports: unknown[] = [];
  const send = vi.spyOn(globalThis, 'fetch');
  try {
    const { tip, trigger } = await add({ interaction: true, openDelay: 0 });
    tip.addEventListener('war-interaction', (event) =>
      reports.push((event as CustomEvent<unknown>).detail),
    );
    tooltipTesting.hover(trigger);
    await settled();
    expect(reports).toEqual([{ cause: 'hover', opens: 1 }]);
    expect(tip.getStats()).toEqual({ opens: 1, byCause: { hover: 1 } });
    tip.getStats().byCause.hover = 10;
    expect(tip.getStats().byCause.hover).toBe(1);
    tip.resetStats();
    expect(tip.getStats().opens).toBe(0);
    expect(send).not.toHaveBeenCalled();
  } finally {
    send.mockRestore();
  }
});

test('TOOL-A05-F11 uses native title as fallback and restores it on disconnect', async () => {
  const trigger = document.createElement('button');
  trigger.title = 'A native fallback';
  const { tip } = await add(
    { progressive: true, content: '' },
    document.body,
    trigger,
  );
  expect(trigger.hasAttribute('title')).toBe(false);
  expect(tip.getState().content).toBe('A native fallback');
  expect(description(trigger)).toBe('A native fallback');
  tip.remove();
  expect(trigger.title).toBe('A native fallback');
});

test('TOOL-A05-F12 helpers exercise keyboard and expose optional positioning diagnostics', async () => {
  const { tip, trigger } = await add();
  tooltipTesting.focus(trigger);
  await settled();
  tooltipTesting.assertOpen(tip);
  expect(tip.shadowRoot!.querySelector('[part=debug]')).toBeNull();
  tip.debug = true;
  await tip.updateComplete;
  expect(tip.shadowRoot!.querySelector('[part=debug]')?.textContent).toContain(
    'top',
  );
  const state = tip.getState();
  expect(state.position?.middleware).toContain('offset');
  tooltipTesting.blur(trigger);
  tooltipTesting.assertOpen(tip, false);
});
