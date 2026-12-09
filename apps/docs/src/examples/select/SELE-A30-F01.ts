import { selectDemo } from '../../lib/select-demo-kit.js';

const fruit = ['Apple', 'Banana', 'Cherry', 'Mango', 'Papaya'];
let snapshot = 'no snapshot yet';
const call = (el: unknown) => el as { getState(): object };

export default selectDemo(
  'SELE-A30-F01',
  'Serializable state snapshot',
  'getState() returns plain JSON with the value, search, history and open state.',
  {
    attributes: [
      ['label', 'Fruit'],
      ['multiple', true],
    ],
    options: fruit,
    props: { value: ['Apple', 'Mango'] },
    state: () => snapshot,
    actions: {
      'Capture snapshot': (el) =>
        (snapshot = JSON.stringify(call(el).getState())),
    },
  },
);
