/** What the bus examples (DATA-A12 F17 to F20) share. */
import { createDataBus, type WarDataBus, type WarDataView } from '@warlockcode/warui';
import { getEmployees, setTable } from './data-view-state-demo.js';

export function setBusTable(view: WarDataView, count: number): ReturnType<typeof getEmployees> {
  const rows = getEmployees(count);
  setTable(view, rows);
  return rows;
}

/** A new bus, with the view on it under the given options. */
export function createViewBus(view: WarDataView, options: Record<string, unknown> = {}): WarDataBus {
  const bus = createDataBus();
  view.stateOptions = { bus: { bus, ...options } };
  return bus;
}

/** A button that stands for another widget on the page. */
export function createButton(doc: Document, label: string, run: () => void): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  return button;
}

/** A panel next to the list, standing for a widget that only knows the bus. */
export function createPanel(view: WarDataView, label: string): HTMLElement {
  const panel = view.ownerDocument.createElement('section');
  panel.setAttribute('aria-label', label);
  view.after(panel);
  return panel;
}
