import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F12',
  title: 'Adjustable timing per SC 2.2.1',
  description: 'Readers can stop or lengthen the timer.',
  expectedBehavior: 'Hover pauses; Give me more time adds ten seconds.',
  code: 'toast.extend(id, 10000);',
  run({ toast, region, button }) {
    region.setAttribute('progress', 'text');
    button('Show toast', () =>
      toast('Your session ends soon', {
        id: 'session',
        duration: 10000,
        action: {
          id: 'more',
          label: 'Give me more time',
          dismiss: 'never',
          onClick: () => {
            toast.extend('session', 10000);
          },
        },
      }),
    );
  },
});
