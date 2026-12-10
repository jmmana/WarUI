import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F08',
  title: 'Global singleton vs scoped toasters',
  description: 'Each toaster id has its own queue.',
  expectedBehavior: 'A toast sent to one id never shows in the other.',
  code: "const left = toastFor('left');\nconst right = toastFor('right');",
  run({ toast, region, button, log, create }) {
    button('Two scopes', () => {
      const a = create({ id: 'scope-a', bufferBeforeMount: false });
      const b = create({ id: 'scope-b', bufferBeforeMount: false });
      a.show('Only in A', { duration: 60000 });
      a.show('Also A', { duration: 60000 });
      b.show('Only in B', { duration: 60000 });
      log(
        `A holds ${a.getSnapshot().length}, B holds ${b.getSnapshot().length}`,
      );
      a.destroy();
      b.destroy();
    });
  },
});
