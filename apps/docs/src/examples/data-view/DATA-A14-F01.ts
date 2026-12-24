import type { WarDataView } from '@warlockcode/warui';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  applyPlaygroundValues,
  getChangeText,
  PLAYGROUND_COLUMNS,
  type PlaygroundValues,
} from '../../lib/data-view-playground.js';

/** What the last render left, so a change keeps the list with its data and scroll. */
interface Playground {
  place: Node | null;
  element: WarDataView;
  values: PlaygroundValues;
  scrollTop: number;
}

let last: Playground | undefined;

const playground = dataviewExample({
  id: 'DATA-A14-F01',
  title: 'Interactive playground',
  expected:
    'Each control changes the live list without a page load and is announced. Data and scroll position stay where the change allows it, and Reset restores the defaults: standard density, no selection, 50 rows, headers on.',
  controls: [
    choice('density', 'Density', 'standard', [
      'compact',
      'standard',
      'comfortable',
    ]),
    choice('selection', 'Selection mode', 'none', [
      'none',
      'single',
      'multiple',
    ]),
    choice('count', 'Row count', '50', ['10', '50', '1000']),
    check('headers', 'Show column headers', true),
  ],
});

export default {
  ...playground,
  async render(target: HTMLElement, values: PlaygroundValues) {
    await import('@warlockcode/warui');
    const doc = target.ownerDocument;
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    // The page renders each change into a new child of the same place.
    const place = target.parentNode;
    const kept = last?.place === place ? last : undefined;
    const element =
      kept?.element ??
      (doc.createElement('war-data-view') as unknown as WarDataView);
    if (!kept) {
      element.keyField = 'id';
      element.layout = 'table';
      element.rowColumns = PLAYGROUND_COLUMNS;
      element.style.cssText = 'display:block;max-height:24rem;overflow:auto';
      // A detached list forgets its position, so it is noted as it moves.
      element.addEventListener('scroll', () => {
        if (last?.element === element && element.isConnected)
          last.scrollTop = element.scrollTop;
      });
    }
    const isSameCount = kept?.values.count === values.count;
    const scrollTop = isSameCount ? (kept?.scrollTop ?? 0) : 0;
    target.append(element, status);
    applyPlaygroundValues(element, values);
    if (kept) status.textContent = getChangeText(kept.values, values);
    last = { place, element, values, scrollTop };
    await element.updateComplete;
    element.scrollTop = scrollTop;
  },
};
