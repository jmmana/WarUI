import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F19',
  'Pluggable persistence adapters',
  'persistence takes any getItem/setItem/removeItem adapter, a key, fields and a ttl.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      const data = new Map<string, string>();
      f.persistence = {
        adapter: {
          getItem: (k) => data.get(k) ?? null,
          setItem: (k, v) => void data.set(k, v),
          removeItem: (k) => void data.delete(k),
        },
        key: 'fruit',
        fields: ['value'],
        ttl: 60,
      };
    },
    actions: [
      [
        'Select and save',
        (f) => {
          f.value = ['Fruit 4'];
          return { saved: f.persistNow() };
        },
      ],
      [
        'Clear',
        (f) => {
          f.clearPersisted();
          return { restored: f.restorePersisted() };
        },
      ],
    ],
  },
);
