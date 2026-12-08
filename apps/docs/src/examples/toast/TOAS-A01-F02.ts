import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F02',
  title: 'Type shortcuts: success, error, warning, info, loading',
  description: 'One shortcut per semantic type.',
  expectedBehavior:
    'Error toasts use role=alert, the others role=status. The loading toast stays until closed.',

  code: "toast.success('Saved');\ntoast.error('Failed');\ntoast.loading('Working');",
  run({ toast, button }) {
    for (const type of [
      'success',
      'error',
      'warning',
      'info',
      'loading',
    ] as const)
      button(type, () => toast[type](`This is a ${type} toast`));
  },
});
