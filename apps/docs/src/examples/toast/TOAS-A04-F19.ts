import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F19',
  title: 'Pause Scope: Single Toast vs Whole Stack',
  description: 'Hovering can pause one toast or the whole region.',
  expectedBehavior:
    'With region, hovering any toast freezes all three. With toast, only the hovered one.',
  code: '<war-toaster pause-scope="region"></war-toaster>',
  run({ toast, region, button }) {
    region.setAttribute('progress', 'bar');
    for (const scope of ['toast', 'region'])
      button(`Scope: ${scope}`, () => {
        region.setAttribute('pause-scope', scope);
        toast.dismissAll({ animate: false });
        for (const n of [1, 2, 3]) toast(`Toast ${n}`, { duration: 10000 });
      });
  },
});
