import { selectDemo, later } from '../../lib/select-demo-kit.js';

const list = ['Compact', 'Cozy', 'Roomy'];
let subscriptions = 0;
const stream = {
  subscribe(observer: { next(options: string[]): void }) {
    subscriptions++;
    observer.next([...list, 'From stream']);
    return () => {
      subscriptions--;
    };
  },
};

export default selectDemo(
  'SELE-A04-F26',
  'Source Swapping Across Types',
  'Swap between array, Map, promise, observable and adapter: the selection stays.',
  {
    attributes: [['label', 'Preset']],
    props: { source: list, value: 'Compact' },
    events: ['war-source-change'],
    state: (el) =>
      `value: ${String(el.getValue())} | open subscriptions: ${subscriptions}`,
    actions: {
      Array: (el) => {
        el.dataAdapter = undefined;
        el.source = list;
      },
      Map: (el) => {
        el.dataAdapter = undefined;
        el.source = new Map(list.map((v) => [v, v]));
      },
      Promise: (el) => {
        el.dataAdapter = undefined;
        el.source = later([...list, 'From promise']);
      },
      Observable: (el) => {
        el.dataAdapter = undefined;
        el.source = stream;
      },
      Adapter: (el) => {
        el.source = undefined;
        el.options = [];
        el.dataAdapter = { load: () => later([...list, 'From adapter']) };
      },
    },
  },
);
