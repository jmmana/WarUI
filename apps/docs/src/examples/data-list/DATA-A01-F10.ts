import { choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F10',
  title: 'Observables and async streams',
  expected:
    'Snapshots arrive from an observable or async iterator. Pause detaches the source, completion keeps the last snapshot, and errors can be retried.',
  controls: [
    choice('source', 'Source type', 'observable', [
      'observable',
      'async iterable',
    ]),
    {
      name: 'interval',
      label: 'Emit interval (milliseconds)',
      type: 'number',
      default: 2000,
      min: 100,
      max: 5000,
    },
  ],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'load';
    let complete = false;
    let failure = false;
    let paused = false;
    let tick = 0;
    const snapshot = () =>
      Array.from({ length: 10 + (tick++ % 11) }, (_, id) => ({
        id,
        name: `Server ${id + 1}`,
        load: `${Math.round(Math.random() * 100)}% load`,
      }));
    const connect = () => {
      complete = false;
      failure = false;
      if (values.source === 'observable') {
        list.dataSource = {
          subscribe(observer) {
            observer.next(snapshot());
            const timer = setInterval(() => {
              if (complete) {
                clearInterval(timer);
                observer.complete?.();
                log('Stream complete; last snapshot retained.');
              } else if (failure) {
                clearInterval(timer);
                observer.error?.(new Error('Simulated stream error'));
              } else observer.next(snapshot());
            }, Number(values.interval));
            return {
              unsubscribe() {
                clearInterval(timer);
              },
            };
          },
        };
      } else {
        list.dataSource = {
          async *[Symbol.asyncIterator]() {
            while (!complete && list.isConnected) {
              if (failure) throw new Error('Simulated stream error');
              yield snapshot();
              await new Promise((resolve) =>
                setTimeout(resolve, Number(values.interval)),
              );
            }
            log('Stream complete; last snapshot retained.');
          },
        };
      }
    };
    button('Emit error', () => {
      failure = true;
    });
    button('Complete stream', () => {
      complete = true;
    });
    button('Pause / resume subscription', () => {
      paused = !paused;
      if (paused) {
        list.dataSource = undefined;
        log('Subscription paused.');
      } else connect();
    });
    button('Retry stream', connect);
    connect();
  },
});
