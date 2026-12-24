import { dataviewExample } from '../../lib/data-view-example.js';
import { createButton, createPanel, createViewBus, setBusTable } from '../../lib/data-view-bus-demo.js';
import { createField, createSelect } from '../../lib/data-view-state-demo.js';

interface Active {
  key?: number;
  item?: Record<string, unknown>;
  position: number;
  total: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export default dataviewExample({
  id: 'DATA-A12-F20',
  title: 'External Detail Panel Sync',
  expected:
    'Moving the focus or the selection updates the panel after the delay. Next and Previous move the active row, over pages too, without taking the focus; Next is off on the last row.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element) {
    const doc = element.ownerDocument;
    setBusTable(element, 40);
    element.id ||= 'tickets-f20';
    const source = createSelect(element, 'Active item follows', ['focus', 'selection']);
    const delay = doc.createElement('input');
    Object.assign(delay, { type: 'range', min: '0', max: '600', step: '100', value: '100' });
    createField(element, 'Delay (ms)', delay);
    const panel = createPanel(element, 'Details');
    // Not a live region: every arrow key would be read out.
    const details = doc.createElement('p');
    let bus: ReturnType<typeof createViewBus>;
    const move = (name: string, to: 'next' | 'prev') => {
      const button = createButton(doc, name, () => bus.publish('cmd:navigate', to));
      button.setAttribute('aria-controls', element.id);
      return button;
    };
    const previous = move('Previous', 'prev');
    const next = move('Next', 'next');
    const connect = () => {
      bus = createViewBus(element, {
        activeItemSource: source.value as 'focus' | 'selection',
        detailSyncDebounceMs: Number(delay.value),
        keepFocus: true,
      });
      bus.subscribe('view:activeItem', (value) => {
        const active = value as Active;
        details.textContent = active.item
          ? `${active.position} of ${active.total}: ${Object.values(active.item).join(', ')}`
          : 'No item';
        previous.disabled = !active.hasPrevious;
        next.disabled = !active.hasNext;
      });
    };
    details.textContent = 'No item';
    connect();
    for (const control of [source, delay]) control.addEventListener('change', connect);
    panel.append(details, previous, next);
  },
});
