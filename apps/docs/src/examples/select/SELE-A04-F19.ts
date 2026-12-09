import { selectDemo } from '../../lib/select-demo-kit.js';

interface Observer {
  next(options: string[]): void;
  error(error: unknown): void;
}
const items = ['Item 1', 'Item 2'];
const listeners = new Set<Observer>();
const stock = {
  subscribe(observer: Observer) {
    listeners.add(observer);
    observer.next([...items]);
    return () => {
      listeners.delete(observer);
    };
  },
};

export default selectDemo(
  'SELE-A04-F19',
  'Observable Source Interop',
  'Any object with subscribe() works; this one is a few lines of plain JavaScript.',
  {
    attributes: [['label', 'Product']],
    props: { options: stock, value: 'Item 1' },
    events: ['war-source-error'],
    state: (el) =>
      `value: ${String(el.getValue())} | subscribers: ${listeners.size}`,
    actions: {
      Emit: () => {
        items.push(`Item ${items.length + 1}`);
        for (const o of listeners) o.next([...items]);
      },
      'Emit error': () => {
        for (const o of listeners) o.error('stream failed');
      },
      'Unbind the stream': (el) => (el.options = [...items]),
      'Bind the stream': (el) => (el.options = stock),
    },
  },
);
