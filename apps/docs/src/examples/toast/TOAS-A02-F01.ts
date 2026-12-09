import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F01',
  title: 'Semantic toast types',
  description:
    'Six built-in types, each with its own accent, icon and politeness.',
  expectedBehavior:
    'Each button shows a toast with that type. Unknown or odd-case types fall back to neutral.',
  code: "toast.success('Saved');\ntoast.error('Failed');\ntoast('x', { type: 'Success' }); // case-insensitive",
  run({ toast, button }) {
    for (const type of [
      'info',
      'success',
      'warning',
      'error',
      'loading',
      'neutral',
    ] as const)
      button(type, () => toast(`${type} toast`, { type }));
    button('Odd case', () =>
      toast('Odd case', { type: 'Success' as 'success' }),
    );
    button('Unknown', () =>
      toast('Unknown type', { type: 'sparkle' as 'info' }),
    );
  },
});
