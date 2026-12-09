import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F04',
  title: 'Appearance variants (filled, subtle, outlined)',
  description: 'Three looks for the same toast.',
  expectedBehavior:
    'Filled uses the accent as background, subtle tints it, outlined keeps only the border.',
  controls: [
    choice('type', 'Type', 'success', ['info', 'success', 'warning', 'error']),
  ],
  code: "toast.success('Saved', { variant: 'subtle' });",
  run({ toast, button, values }) {
    for (const variant of ['filled', 'subtle', 'outlined'] as const)
      button(variant, () =>
        toast.success(`${variant} variant`, {
          variant,
          type: values.type as 'success',
        }),
      );
  },
});
