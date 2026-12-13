import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const limits: Record<string, number> = { Basic: 1, Pro: 3, Max: 99 };

export default warMultiSelectExample(
  'MULT-A15-F15',
  'Cross-Field Validation',
  'Validators read sibling values and validateDeps re-runs them when the plan changes.',
  [],
  {
    setup: (f) => {
      f.options = ['Backup', 'Support', 'Analytics', 'Audit log'];
      f.value = ['Backup', 'Support', 'Analytics'];
      f.siblings = { plan: 'Pro' };
      f.validateDeps = ['Pro'];
      f.validators = [
        (values, ctx) => {
          const plan = String(ctx.siblings['plan']);
          return values.length > (limits[plan] ?? 0)
            ? {
                key: 'plan',
                message: `${plan} plan allows ${limits[plan]} add-on.`,
              }
            : null;
        },
      ];
    },
    actions: [
      [
        'Switch to Basic',
        async (f) => {
          f.siblings = { plan: 'Basic' };
          f.validateDeps = ['Basic'];
          await f.updateComplete;
          return { errors: f.errors.map((e) => e.message) };
        },
      ],
      [
        'Revalidate',
        (f) => {
          f.revalidate();
          return { invalid: f.errors.length > 0 };
        },
      ],
    ],
  },
);
