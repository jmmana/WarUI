import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F09',
  'Automatic retry',
  'Two failures are retried with backoff.',
  {
    attributes: [
      ['load-retries', '2'],
      ['retry-delay', '300'],
    ],
    options: [],
    props: {
      loader: (() => {
        let n = 0;
        return () =>
          n++ < 2
            ? Promise.reject(new Error('offline'))
            : later(['Recovered'], 200);
      })(),
    },
    events: ['war-load-error', 'war-load'],
  },
);
