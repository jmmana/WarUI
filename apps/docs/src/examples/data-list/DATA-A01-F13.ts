import { choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F13',
  title: 'Client vs server mode switching',
  expected:
    'In client mode sorting and filtering produce no requests. In server mode each change requests data. In auto mode crossing the threshold switches modes, emits modeChange and keeps the sort and filter.',
  controls: [
    choice('mode', 'Mode', 'auto', ['client', 'server', 'auto']),
    choice('size', 'Dataset size', '500', ['500', '5000', '1000000']),
    { name: 'threshold', label: 'Threshold', type: 'number', default: 1000 },
  ],
  setup(list, values, log, button) {
    const size = Number(values.size);
    let requests = 0;
    list.itemKey = 'id';
    list.textField = 'name';
    list.count = 25;
    list.mode =
      values.mode === 'client' || values.mode === 'server'
        ? values.mode
        : 'auto';
    list.autoThreshold = Number(values.threshold);
    list.dataProvider = (request) => {
      requests += 1;
      const wanted = Math.min(request.count, size - request.start);
      let items = Array.from({ length: Math.max(0, wanted) }, (_, offset) => {
        const id = request.start + offset;
        return { id, name: `Record ${String(id + 1).padStart(7, '0')}` };
      });
      const filter = String(request.filter ?? '').toLowerCase();
      if (filter)
        items = items.filter((item) =>
          item.name.toLowerCase().includes(filter),
        );
      if (
        (request.sort as { direction?: string } | undefined)?.direction ===
        'desc'
      )
        items.reverse();
      return { items, total: size };
    };
    const report = () =>
      log(`Active mode: ${list.activeMode} | provider requests: ${requests}`);
    list.addEventListener('modeChange', report);
    list.addEventListener('dataLoad', report);
    button('Sort descending', () => {
      list.sort = { field: 'name', direction: 'desc' };
    });
    button('Filter "00001"', () => {
      list.filter = '00001';
    });
    button('Clear', () => {
      list.sort = undefined;
      list.filter = '';
    });
  },
});
