/** Theme tokens and pointer gestures load with their attributes, set at creation or later. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarTimeline } from './war-timeline.js';

const events = [{ id: 'a', title: 'A', start: '2026-01-01', end: '2026-01-10' }];

async function mount(props: Record<string, unknown> = {}): Promise<WarTimeline> {
  const element = document.createElement('war-timeline');
  Object.assign(element, { events, timeZone: 'UTC', locale: 'en' }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** Drags from x=10 to x=90 on the card of an event, or on the empty canvas. */
function drag(element: WarTimeline, selector: string): void {
  const node = element.shadowRoot!.querySelector(selector)!;
  for (const [type, x] of [
    ['pointerdown', 10],
    ['pointermove', 90],
    ['pointerup', 90],
  ] as const) {
    const event = new MouseEvent(type, { clientX: x, clientY: 0, bubbles: true });
    Object.defineProperty(event, 'pointerId', { value: 1 });
    node.dispatchEvent(event);
  }
}

const start = (element: WarTimeline) => String(element.items[0]!.start);

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('loads neither feature for a plain timeline', async () => {
  const theming = vi.spyOn(WarTimeline.features['theming'], 'load');
  const dragging = vi.spyOn(WarTimeline.features['dragging'], 'load');
  await mount();
  expect(theming).not.toHaveBeenCalled();
  expect(dragging).not.toHaveBeenCalled();
});

it('applies the theme and brand set at creation', async () => {
  const element = await mount({ theme: 'dark', brand: ['#', '3355ff'].join('') });
  expect(element.style.getPropertyValue('--war-color-surface')).not.toBe('');
  expect(element.style.getPropertyValue('--war-color-primary')).not.toBe('');
});

it('applies a theme set later and removes it when set back to auto', async () => {
  const element = await mount();
  expect(element.style.getPropertyValue('--war-color-surface')).toBe('');
  element.theme = 'dark';
  await element.updateComplete;
  await vi.waitFor(() =>
    expect(element.style.getPropertyValue('--war-color-surface')).not.toBe(''),
  );
  element.theme = 'auto';
  await element.updateComplete;
  expect(element.style.getPropertyValue('--war-color-surface')).toBe('');
});

it('moves an event when draggable at creation', async () => {
  const element = await mount({ draggable: true, spacing: 'proportional', orientation: 'horizontal' });
  const before = start(element);
  drag(element, '[data-id="a"]');
  await element.updateComplete;
  expect(start(element)).not.toBe(before);
});

it('moves an event when draggable is set later', async () => {
  const element = await mount({ spacing: 'proportional', orientation: 'horizontal' });
  const before = start(element);
  drag(element, '[data-id="a"]');
  expect(start(element)).toBe(before);
  element.draggable = true;
  await element.updateComplete;
  drag(element, '[data-id="a"]');
  await element.updateComplete;
  expect(start(element)).not.toBe(before);
});

it('selects a range when range-select is set later', async () => {
  const element = await mount({ spacing: 'proportional', orientation: 'horizontal' });
  element.rangeSelect = true;
  await element.updateComplete;
  drag(element, '[part="canvas"]');
  expect(element.range).toBeTruthy();
});
