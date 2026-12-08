import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F08',
  'Error with retry',
  'The first request fails; press Retry.',
  {
    options: [],
    props: {
      loader: (() => {
        let n = 0;
        return () =>
          n++ < 1
            ? Promise.reject(new Error('offline'))
            : later(['Recovered'], 200);
      })(),
    },
    events: ['war-load-error', 'war-load'],
  },
);
