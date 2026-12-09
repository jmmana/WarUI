import { selectDemo } from '../../lib/select-demo-kit.js';

const fruit = ['Apple', 'Banana', 'Cherry', 'Mango', 'Papaya'];
let writes = 0;
const counter = {
  read: () => undefined,
  write: () => writes++,
  clear: () => undefined,
};

export default selectDemo(
  'SELE-A30-F11',
  'Debounced and batched writes',
  'Several quick changes become one write. flushPersist() writes at once.',
  {
    attributes: [
      ['label', 'Fruit'],
      ['multiple', true],
      ['select-all', true],
    ],
    options: fruit,
    props: {
      persistKey: 'fruit',
      persistAdapter: counter,
      persistDebounce: 1500,
    },
    events: ['war-persist'],
    state: () => `writes: ${writes}`,
    actions: {
      'Show count': () => undefined,
      'Flush now': (el) =>
        (el as unknown as { flushPersist(): void }).flushPersist(),
    },
  },
);
