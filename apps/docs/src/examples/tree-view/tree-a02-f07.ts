import type { Example } from '../../lib/examples';
import {
  frameworkSources,
  makeItems,
  mountTree,
  num,
} from '../../lib/tree-lazy-demo';

const source = `const model = new TreeModel(
  [{ name: 'Projects', lazy: true }],
  {
    children: 'kids',
    label: 'name',
    hasLazyChildren: (item) => item.lazy === true,
    streamMode: 'append', // or 'replace'
    itemKey: (item) => item.name, // de-duplicates chunks in append mode
    // Any object with subscribe(observer) works, for example an RxJS Observable.
    loadChildren: (item) => ({
      subscribe(observer) {
        let chunk = 0;
        const timer = setInterval(() => {
          chunk++;
          observer.next(searchService.batch(item, chunk));
          if (chunk === 4) {
            clearInterval(timer);
            observer.complete();
          }
        }, 500);
        return { unsubscribe: () => clearInterval(timer) };
      },
    }),
    onChildrenChunk: ({ items, count }) => console.log(items.length, count),
  },
);
model.expand('0');`;

const example: Example = {
  featureId: 'TREE-A02-F07',
  title: 'TreeView observable and streaming loaders',
  description:
    'A loader may return any object with subscribe(observer) instead of a promise. Each emission appends to or replaces the children, completion ends loading, and an error keeps the children already received.',
  expectedBehavior:
    'In append mode the children grow chunk by chunk and the node stays loading until completion. In replace mode each emission replaces the list. An error mid-stream keeps the received children and shows the error row with Retry. Collapsing unsubscribes (see the log).',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'loadChildren',
      type: '(item, signal) => PromiseLike<T[]> | Subscribable<T[]>',
      description: 'May return any object with subscribe(observer); no reactive library is required.',
    },
    {
      kind: 'property',
      name: 'streamMode',
      type: "'append' | 'replace'",
      description: 'Whether each emission is added (default, de-duplicated by itemKey) or replaces the list.',
    },
    {
      kind: 'property',
      name: 'itemKey',
      type: '(item) => unknown',
      description: 'Identity used to drop duplicates in append mode.',
    },
    {
      kind: 'event',
      name: 'onChildrenChunk',
      type: '{ node, items, count, mode }',
      description: 'Fires for each applied emission.',
    },
    {
      kind: 'method',
      name: 'loadState(id)',
      type: "{ state: 'idle' | 'loading' | 'error', partial, reason }",
      description: 'partial is true when an error left earlier children in place.',
    },
  ],
  controls: [
    {
      name: 'streamMode',
      label: 'streamMode',
      type: 'select',
      default: 'append',
      options: [
        { value: 'append', label: 'append' },
        { value: 'replace', label: 'replace' },
      ],
    },
    { name: 'chunks', label: 'Chunk count', type: 'number', default: 4, min: 1, max: 10 },
    { name: 'interval', label: 'Chunk interval (ms)', type: 'number', default: 500, min: 0, max: 3000 },
    { name: 'errorAt', label: 'Error on chunk N (0 = never)', type: 'number', default: 0, min: 0, max: 10 },
  ],
  sources: frameworkSources(source),
  render(target, values) {
    const mode = values.streamMode === 'replace' ? 'replace' : 'append';
    const chunks = Math.max(1, num(values.chunks, 4));
    const interval = Math.max(0, num(values.interval, 500));
    const errorAt = Math.max(0, num(values.errorAt, 0));
    target.replaceChildren();
    mountTree(target, (log) => ({
      streamMode: mode,
      itemKey: (item) => item.name,
      loadChildren: (parent) => ({
        subscribe(observer) {
          let n = 0;
          let timer: ReturnType<typeof setTimeout> | undefined;
          const step = (): void => {
            n++;
            if (errorAt > 0 && n === errorAt) {
              observer.error?.(new Error('Stream failed'));
              return;
            }
            observer.next(makeItems(parent.name, 10, (n - 1) * 10));
            if (n >= chunks) observer.complete?.();
            else timer = setTimeout(step, interval);
          };
          step();
          return {
            unsubscribe() {
              clearTimeout(timer);
              log(`unsubscribed from ${parent.name}`);
            },
          };
        },
      }),
      onChildrenChunk: ({ node, items, count }) =>
        log(`${node.label}: +${items.length} items (${count} children)`),
      onLoadError: ({ node, reason, partial }) =>
        log(`${node.label}: error (${reason}), partial=${partial}`),
    }));
  },
};

export default example;