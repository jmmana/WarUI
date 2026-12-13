import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F14',
  title: 'Live-region announcement capture',
  description: 'Capture what is announced in a test.',
  expectedBehavior:
    'captureAnnouncements returns records with text, politeness, time and toast id; stopCapture ends it.',

  code: 'const { records, stopCapture } = captureAnnouncements(store);',
  run({ toast, button, log, store }) {
    const records: string[] = [];
    let stop = () => {};
    button('Start capture', () => {
      stop();
      stop = store.announcer.subscribe((a) => {
        records.push(a.text);
        log(
          `record ${records.length}: ${JSON.stringify({ text: a.text, politeness: a.politeness, toastId: a.toastId })}`,
        );
      });
    });
    button('Show toast', () => toast.success('Captured'));
    button('Stop capture', () => stop());
  },
});
