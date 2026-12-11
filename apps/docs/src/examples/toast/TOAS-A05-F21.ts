import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F21',
  title: 'Queue persistence across route changes and remounts',
  description: 'Toasts survive a remount.',
  expectedBehavior:
    'Fire a toast, then remount the toaster: the toast returns with its remaining time.',

  code: "createToaster({ restore: { all: true, storage: 'memory' } });",
  run({ toast, button, log, create, toasterId }) {
    const config = {
      id: toasterId,
      bufferBeforeMount: false,
      restore: {
        all: true,
        storage: 'memory' as const,
        storageKey: 'war-toast-demo-queue',
      },
    };
    create(config);
    button('Fire toast then remount', () => {
      toast('Item deleted', { id: 'deleted', duration: 20000 });
      create(config).destroy();
      const again = create({
        ...config,
        restore: {
          ...config.restore,
          onToastRestore: (r) => log(`restored ${r.message}`),
        },
      });
      log(
        `after remount: ${again.restoreToasts()} restored, ${again.getSnapshot().length} shown`,
      );
    });
  },
});
