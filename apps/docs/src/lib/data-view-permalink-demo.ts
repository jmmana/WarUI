import type { WarDataView } from '@warlockcode/warui';
import {
  applyPlaygroundValues,
  PLAYGROUND_COLUMNS,
} from './data-view-playground.js';
import {
  formatPermalinkState,
  parsePermalinkState,
  PERMALINK_DEFAULTS,
  type PermalinkState,
} from './data-view-permalink.js';
import { getPlaygroundSource } from './data-view-source.js';

export const PERMALINK_PARAMETER = 'state';

const KNOBS = [
  ['density', 'Density', ['compact', 'standard', 'comfortable']],
  ['selection', 'Selection mode', ['none', 'single', 'multiple']],
  ['count', 'Row count', ['10', '50', '1000']],
  ['headers', 'Column headers', ['on', 'off']],
] as const;

/** The knobs and the list the link carries. */
function getState(
  element: WarDataView,
  knobs: HTMLSelectElement[],
): PermalinkState {
  const value = (name: string) =>
    knobs.find((knob) => knob.name === name)!.value;
  return {
    density: value('density'),
    selection: value('selection'),
    count: value('count'),
    headers: value('headers') === 'on',
    sort: element.getSort(),
    selected: [...element.selectedKeys],
  };
}

/** Puts a state on the knobs and the list. */
function applyState(
  element: WarDataView,
  knobs: HTMLSelectElement[],
  state: PermalinkState,
): void {
  for (const knob of knobs) {
    const found = state[knob.name as keyof PermalinkState];
    knob.value =
      typeof found === 'boolean' ? (found ? 'on' : 'off') : String(found);
  }
  applyPlaygroundValues(element, { ...state, sort: '', selected: '' });
  element.setSort(state.sort);
  element.selectedKeys = state.selected;
}

/** Downloads the HTML source of the state. It loads the package, so it is not offline. */
function handleExport(element: WarDataView, state: PermalinkState): void {
  const { sort: _sort, selected: _selected, ...values } = state;
  const code = getPlaygroundSource('html', { ...values, onlyChanged: true });
  const link = element.ownerDocument.createElement('a');
  link.href = URL.createObjectURL(new Blob([code], { type: 'text/html' }));
  link.download = 'data-view.html';
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Draws the playground with its own knobs and the permalink and export buttons. */
export function renderPermalinkDemo(
  element: WarDataView,
  log: (message: string) => void,
  button: (label: string, run: () => void) => void,
): void {
  const doc = element.ownerDocument;
  element.keyField = 'id';
  element.layout = 'table';
  element.rowColumns = PLAYGROUND_COLUMNS;
  element.style.cssText = 'display:block;max-height:24rem;overflow:auto';
  const knobs = KNOBS.map(([name, label, options]) => {
    const select = doc.createElement('select');
    select.name = name;
    select.setAttribute('aria-label', label);
    for (const value of options) {
      const option = doc.createElement('option');
      option.value = value;
      option.textContent = value;
      select.append(option);
    }
    element.before(select);
    select.addEventListener('change', () =>
      applyState(element, knobs, getState(element, knobs)),
    );
    return select;
  });
  applyState(element, knobs, PERMALINK_DEFAULTS);
  const found = new URLSearchParams(location.search).get(PERMALINK_PARAMETER);
  if (found)
    void parsePermalinkState(found).then(({ state, notices }) => {
      applyState(element, knobs, state);
      log(notices.join('. ') || 'State restored from the link.');
    });
  button('Copy permalink', () => {
    void formatPermalinkState(getState(element, knobs)).then(async (text) => {
      const address = new URL(location.href);
      address.searchParams.set(PERMALINK_PARAMETER, text);
      try {
        await navigator.clipboard.writeText(address.href);
        log('Permalink copied.');
      } catch {
        log(`Copy the link by hand: ${address.href}`);
      }
    });
  });
  button('Export HTML', () => {
    handleExport(element, getState(element, knobs));
    log('HTML file exported.');
  });
}
