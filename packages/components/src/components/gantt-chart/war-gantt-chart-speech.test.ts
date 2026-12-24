import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Design', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Build', start: '2027-03-08', duration: 5, category: 'dev' },
];

const getRegion = () =>
  document.querySelector<HTMLElement>('[data-war-live-region="polite"]');

function createChart(properties: object = {}): WarGanttChart {
  const element = document.createElement('war-gantt-chart') as WarGanttChart;
  Object.assign(element, { tasks: TASKS }, properties);
  return element;
}

const ready = (element: WarGanttChart) =>
  new Promise((done) => {
    element.addEventListener('war-ready', done, { once: true });
    document.body.append(element);
  });

afterEach(() => document.body.replaceChildren());

describe('war-gantt-chart announcements and late texts', () => {
  it('never shows a message key or an unnamed control while texts arrive', async () => {
    const element = createChart({ legend: { visible: true } });
    const faults: string[] = [];
    const check = () => {
      const root = element.shadowRoot!;
      if (root.textContent.includes('ganttChart')) faults.push('key in text');
      for (const node of root.querySelectorAll('[aria-label], [title]')) {
        const name =
          node.getAttribute('aria-label') ?? node.getAttribute('title');
        if (!name || name.includes('ganttChart')) faults.push(node.outerHTML);
      }
      for (const node of root.querySelectorAll('.toolbar button, .legend li'))
        if (!node.textContent.trim() && !node.getAttribute('aria-label'))
          faults.push(node.outerHTML);
    };
    const observer = new MutationObserver(check);
    const done = ready(element);
    observer.observe(element.shadowRoot!, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    await done;
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('.legend li')).toBeTruthy(),
    );
    check();
    observer.disconnect();
    expect(element.shadowRoot!.querySelector('.toolbar button')).toBeTruthy();
    expect(faults).toEqual([]);
  });

  it('says its first message in a region that was already there, empty', async () => {
    const element = createChart({ hideToolbar: true });
    await ready(element);
    await vi.waitFor(() => expect(getRegion()).toBeTruthy());
    const region = getRegion()!;
    expect(region.textContent).toBe('');
    element.zoomIn();
    await vi.waitFor(() => expect(region.textContent).not.toBe(''));
    expect(getRegion()).toBe(region);
  });

  it('keeps a message sent while the code loads', async () => {
    const element = createChart({ hideToolbar: true });
    document.body.append(element);
    await element.updateComplete;
    element.zoomIn();
    await vi.waitFor(() => expect(getRegion()?.textContent).toBeTruthy());
  });
});
