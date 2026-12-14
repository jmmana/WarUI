import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F03',
  title: 'Custom group key functions',
  expected:
    'Switching the preset regroups instantly. Headers show the label while getGroups() reports the key.',
  controls: [
    choice('preset', 'Key function', 'band', ['band', 'parity', 'initial']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    const preset = String(values.preset ?? 'band');
    element.groupBy = (item) => {
      const id = Number(item.id);
      if (preset === 'parity') return id % 2 ? 'Odd' : 'Even';
      if (preset === 'initial') return { key: 'T', label: 'Tickets' };
      return {
        key: Math.floor(id / 10),
        label: `IDs ${Math.floor(id / 10) * 10}+`,
      };
    };
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
      owner: { team: ['north', 'south'][id % 2] },
    }));
  },
});
