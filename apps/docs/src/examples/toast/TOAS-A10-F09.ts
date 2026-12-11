import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F09',
  title: 'Nested providers and context resolution',
  description:
    'Resolve the nearest toaster and route a toast to a parent or root.',
  expectedBehavior:
    'Each button targets a different scope; the log shows which scope received the toast.',
  controls: [
    choice('target', 'target', 'nearest', ['nearest', 'parent', 'root', 'id']),
  ],
  code: "const root = createToasterScope({ id: 'root' });\nconst feature = root.child('feature');\nfeature.show('Hi', { target: 'root' });",
  run({ button, log, values, toasterId }) {
    button('Show with target', async () => {
      const { createToasterScope } = await import('@warlockcode/warui');
      const id = `scope-${toasterId}`;
      const root = createToasterScope({
        id: `${id}-root`,
        config: { maxVisible: 3 },
      });
      const feature = root.child(`${id}-feature`);
      const deep = feature.child(`${id}-deep`);
      deep.show(`Sent to ${String(values.target)}`, {
        target:
          String(values.target) === 'id'
            ? `${id}-feature`
            : (String(values.target) as 'nearest'),
        duration: 0,
      });
      for (const scope of [root, feature, deep])
        log(`${scope.id}: ${scope.store.getAll().length}`);
    });
  },
});
