import { selectDemo } from '../../lib/select-demo-kit.js';

const fruit = ['Apple', 'Banana', 'Cherry', 'Mango', 'Papaya'];
let fault = 'none';
const faulty = {
  read: () => {
    if (fault === 'corrupt') return JSON.parse('{') as unknown;
    if (fault === 'blocked') throw new DOMException('off', 'SecurityError');
    return undefined;
  },
  write: () => {
    if (fault === 'quota') throw new DOMException('full', 'QuotaExceededError');
    if (fault === 'blocked') throw new DOMException('off', 'SecurityError');
  },
  clear: () => undefined,
};
const setup = {
  options: fruit,
  persistKey: 'faulty',
  persistAdapter: faulty,
};
let attempts = 0;
/** A new key makes the select read storage again. */
const inject = (el: Record<string, unknown>, next: string) => {
  fault = next;
  el.persistKey = `faulty-${attempts++}`;
};

export default selectDemo(
  'SELE-A30-F22',
  'Persistence error handling',
  'A faulty storage reports a typed error and the select keeps working.',
  {
    attributes: [['label', 'Fruit']],
    options: fruit,
    props: setup,
    events: ['war-persist-error'],
    actions: {
      'Inject: none': (el) => inject(el, 'none'),
      'Inject: quota': (el) => inject(el, 'quota'),
      'Inject: storage disabled': (el) => inject(el, 'blocked'),
      'Inject: corrupt JSON': (el) => inject(el, 'corrupt'),
    },
  },
);
