import type { WarDataView, WarDataViewEventDetails } from '@warlockcode/warui';

/** The events the log listens to, with the group their checkbox filters. */
const EVENTS: Readonly<Partial<Record<keyof WarDataViewEventDetails, string>>> = {
  'item-click': 'Rows',
  'selection-change': 'Selection',
  'sort-change': 'Sorting',
  'search-change': 'Search',
  'filter-change': 'Filters',
  'page-change': 'Paging',
  'page-size-change': 'Paging',
  'layout-change': 'Layout',
  'load-state-change': 'Data',
  'data-change': 'Data',
  'visible-range-change': 'Scroll',
};
const SCROLL_PAUSE = 250;

interface Entry {
  group: string;
  line: HTMLElement;
  payload: HTMLElement;
}

/** A checkbox with its label. */
function createCheck(
  doc: Document,
  text: string,
  checked: boolean,
  run: (on: boolean) => void,
): HTMLLabelElement {
  const label = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => run(input.checked));
  label.append(input, ` ${text} `);
  return label;
}

/**
 * Draws the event log of a list: one entry per event in the order they arrive,
 * with its time and payload; filtered-out events are counted and not shown.
 */
export function renderEventLog(
  element: WarDataView,
  log: (message: string) => void,
): void {
  const doc = element.ownerDocument;
  const bar = doc.createElement('fieldset');
  const legend = doc.createElement('legend');
  legend.textContent = 'Event log';
  const list = doc.createElement('ol');
  list.setAttribute('role', 'log');
  list.setAttribute('aria-label', 'Events');
  list.setAttribute('aria-live', 'off');
  list.tabIndex = 0;
  list.style.cssText = 'max-height:16rem;overflow:auto';
  const entries: Entry[] = [];
  const hidden = new Set<string>();
  let isPaused = false;
  let isExpanded = false;
  let filtered = 0;
  let lastScroll = -SCROLL_PAUSE;
  const report = (): void => log(`Shown ${list.children.length}, filtered out ${filtered}`);
  bar.append(legend);
  for (const group of new Set(Object.values(EVENTS)))
    bar.append(
      createCheck(doc, group, true, (on) => {
        if (on) hidden.delete(group);
        else hidden.add(group);
        for (const entry of entries)
          if (entry.group === group) entry.line.hidden = !on;
      }),
    );
  bar.append(
    createCheck(doc, 'Pause log', false, (on) => (isPaused = on)),
    createCheck(doc, 'Expand payloads', false, (on) => {
      isExpanded = on;
      for (const entry of entries) entry.payload.hidden = !on;
    }),
    createCheck(doc, 'Announce events', false, (on) =>
      list.setAttribute('aria-live', on ? 'polite' : 'off'),
    ),
  );
  const clear = doc.createElement('button');
  clear.type = 'button';
  clear.textContent = 'Clear log';
  clear.addEventListener('click', () => {
    list.replaceChildren();
    entries.length = 0;
    filtered = 0;
    report();
  });
  bar.append(clear);
  const start = performance.now();
  for (const [name, group] of Object.entries(EVENTS))
    element.addEventListener(`war-${name}`, (event) => {
      if (isPaused) return;
      const time = performance.now() - start;
      // Scrolling fires often: the log takes one entry per pause, the event is not throttled.
      if (group === 'Scroll') {
        if (time - lastScroll < SCROLL_PAUSE) return;
        lastScroll = time;
      }
      if (hidden.has(group)) {
        filtered += 1;
        report();
        return;
      }
      const line = doc.createElement('li');
      line.tabIndex = 0;
      line.textContent = `war-${name} at ${Math.round(time)} ms`;
      const payload = doc.createElement('pre');
      payload.textContent = JSON.stringify((event as CustomEvent).detail, null, 1);
      payload.hidden = !isExpanded;
      line.append(payload);
      list.append(line);
      entries.push({ group, line, payload });
      report();
    });
  element.after(bar, list);
}
