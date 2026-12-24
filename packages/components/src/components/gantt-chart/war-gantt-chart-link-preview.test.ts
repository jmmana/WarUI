import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'back', name: 'Backend' },
  { id: 'a', parentId: 'back', name: 'Model', start: '2027-03-01' },
  { id: 'b', parentId: 'back', name: 'Service', start: '2027-03-03' },
  { id: 'c', name: 'Screens', start: '2027-03-10' },
  { id: 'd', name: 'Release', start: '2027-03-17' },
  { id: 'e', name: 'Notes', start: '2027-03-17' },
];
const LINKS = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'ac', from: 'a', to: 'c' },
  { id: 'bc', from: 'b', to: 'c', type: 'SS' as const },
  { id: 'cd', from: 'c', to: 'd' },
];

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, dependencies: LINKS }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  await vi.waitFor(() => expect(find(element, 'path.link')).toBeTruthy());
  return element;
}

const find = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

const getSpoken = () =>
  document.querySelector('[data-war-live-region="polite"]')!.textContent.trim();

const getLane = (element: WarGanttChart, id: string) =>
  find(element, `.timeline-pane .row[data-id="${id}"] [data-col]`)!;

function press(target: Element, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

async function focusTask(element: WarGanttChart, id: string) {
  getLane(element, id).focus();
  await element.updateComplete;
}

describe('war-gantt-chart link drawn by dragging', () => {
  it('judges the own bar only after the pointer has left it', async () => {
    const onLinkValidate = vi.fn();
    const element = await createChart({ onLinkValidate });
    await focusTask(element, 'e');
    const bar = find(element, '.bar[data-id="e"]')!;
    // Rows are 36 px: back, a, b, c, d, e.
    find(element, '.timeline-pane .body')!.getBoundingClientRect = () =>
      new DOMRect(0, 0, 800, 216);
    bar.getBoundingClientRect = () => new DOMRect(200, 180, 100, 18);
    const move = (x: number, y: number) =>
      window.dispatchEvent(
        new PointerEvent('pointermove', { clientX: x, clientY: y }),
      );
    await vi.waitFor(() => {
      bar.querySelector('[data-drag="link-end"]')!.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          composed: true,
          button: 0,
          clientX: 300,
          clientY: 189,
        }),
      );
      move(310, 189);
      expect(find(element, '.link-band')).toBeTruthy();
    });
    expect(find(element, '.link-tip')).toBeNull();
    expect(bar.classList).not.toContain('link-invalid');
    expect(onLinkValidate).not.toHaveBeenCalled();
    move(600, 189);
    move(290, 189);
    expect(bar.classList).toContain('link-invalid');
    expect(find(element, '.link-tip')!.textContent).toBe(
      'A task cannot link to itself',
    );
    window.dispatchEvent(new PointerEvent('pointercancel'));
  });
});

describe('war-gantt-chart link made with keys', () => {
  it('judges the focused row again when S or F change the type', async () => {
    const element = await createChart({
      validateLink: (_source, _target, type) => type === 'FS' || 'Only FS',
    });
    await focusTask(element, 'b');
    await vi.waitFor(async () => {
      press(getLane(element, 'b'), 'l');
      await element.updateComplete;
      expect(getSpoken()).toContain('Linking from Service');
    });
    await focusTask(element, 'e');
    const bar = find(element, '.bar[data-id="e"]')!;
    expect(bar.classList).toContain('link-valid');
    press(getLane(element, 'e'), 's');
    await element.updateComplete;
    expect(bar.classList).toContain('link-invalid');
    expect(find(element, '.link-tip')!.textContent).toBe('Only FS');
  });
});
