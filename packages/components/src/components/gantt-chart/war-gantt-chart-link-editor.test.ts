import { afterEach, describe, expect, it } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = ['a', 'b', 'c'].map((id, at) => ({
  id,
  name: id.toUpperCase(),
  start: `2027-03-0${at * 3 + 1}`,
  duration: 2,
}));
const LINKS = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'bc', from: 'b', to: 'c' },
];

afterEach(() => document.body.replaceChildren());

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
  await element.updateComplete;
  return element;
}

const find = <T extends Element = HTMLElement>(
  element: WarGanttChart,
  selector: string,
) => element.shadowRoot!.querySelector<T>(selector)!;

const fire = (target: Element, event: Event) => target.dispatchEvent(event);
const press = (target: Element, key: string) =>
  fire(
    target,
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

/** Fills the form and saves it. */
function save(element: WarGanttChart, type: string, lag: string): void {
  find<HTMLSelectElement>(element, '.link-editor select').value = type;
  find<HTMLInputElement>(element, '.link-editor input').value = lag;
  find<HTMLButtonElement>(element, '.link-editor [type="submit"]').click();
}

describe('war-gantt-chart link form', () => {
  it('opens on a double click and on Enter, and saves both at once', async () => {
    const told: unknown[] = [];
    const element = await createChart({
      onLinkUpdate: (change) => told.push([change.old.type, change.new.type]),
    });
    fire(
      find(element, '.hit[data-link="ab"]'),
      new MouseEvent('dblclick', { bubbles: true, composed: true }),
    );
    expect(find(element, '.link-editor').getAttribute('aria-label')).toBe(
      'Link from A to B',
    );
    press(find(element, '.link-editor select'), 'Escape');
    expect(element.shadowRoot!.querySelector('.link-editor')).toBeNull();
    element.selectLink('ab');
    await element.updateComplete;
    press(find(element, '.root'), 'Enter');
    save(element, 'SS', '1');
    expect(element.dependencies[0]).toMatchObject({ type: 'SS', lag: 1 });
    expect(told).toEqual([[undefined, 'SS']]);
    expect(element.shadowRoot!.querySelector('.link-editor')).toBeNull();
    expect(element.shadowRoot!.activeElement).toBe(find(element, '.root'));
  });

  it('keeps the link for `false`, a bad lag and a refused loop', async () => {
    const element = await createChart({
      onBeforeLinkUpdate: () => false,
    });
    expect(element.openLinkEditor('ab')).toBe(true);
    save(element, 'SS', 'soon');
    expect(find(element, '.link-editor p').textContent).toBe(
      'Write the lag as a whole number',
    );
    save(element, 'SS', '1');
    expect(element.dependencies).toEqual(LINKS);
    expect(find(element, '.link-editor p').textContent).toBe(
      'That change is not possible',
    );
    expect(element.updateLink('ab', { lag: 3 })).toBe(false);
  });

  it('is not there when read-only or switched off, and leaves with its link', async () => {
    const element = await createChart({ readOnlyLinks: true });
    expect(element.openLinkEditor('ab')).toBe(false);
    element.readOnlyLinks = false;
    element.linkEditor = 'none';
    expect(element.openLinkEditor('ab')).toBe(false);
    element.linkEditor = 'dialog';
    expect(element.openLinkEditor('ab')).toBe(true);
    element.tasks = TASKS.slice(1);
    element.dependencies = LINKS.slice(1);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.link-editor')).toBeNull();
  });
});
