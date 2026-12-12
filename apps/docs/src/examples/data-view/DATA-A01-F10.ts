import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import type { WarDataViewObserver } from '@warlockcode/warui';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F10',
  title: 'Observable streams',
  expected:
    'Snapshots replace rows; change sets apply incremental updates. Pause buffers; unmount unsubscribes.',
  controls: [
    choice('mode', 'Stream mode', 'snapshot', ['snapshot', 'changeset']),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    let observer: WarDataViewObserver | undefined;
    let paused = false;
    let tick = 0;
    element.streamMode = values.mode as 'snapshot' | 'changeset';
    element.onStreamComplete = () => log('Stream complete; last rows retained');
    element.onStreamError = (error) => log(error.message);
    element.data = {
      subscribe(value) {
        observer = value;
        value.next(products(5));
        const timer = setInterval(() => {
          const row = { id: 1, name: `Host tick ${++tick}` };
          value.next(values.mode === 'snapshot' ? [row] : { updated: [row] });
        }, 2000);
        return () => {
          clearInterval(timer);
          log('Unsubscribed');
        };
      },
    };
    button('Pause / Resume', () => {
      paused = !paused;
      if (paused) element.pauseStream();
      else element.resumeStream();
      log(paused ? 'Paused' : 'Resumed');
    });
    button('Emit error', () => observer?.error(new Error('Stream failure')));
    button('Complete', () => observer?.complete());
    const anchor = document.createComment('stream mount');
    element.before(anchor);
    button('Unmount / mount', () => {
      if (element.isConnected) element.remove();
      else anchor.after(element);
    });
  },
});
