import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F07',
  'Schema-based validation adapters',
  'warStepperSchemaAdapter accepts any schema with a Zod-like safeParse.',
  {
    setup: async ({ s, log, button }) => {
      const { warStepperSchemaAdapter } = await import('@warlockcode/warui');
      const schema = {
        safeParse: (value: unknown) =>
          (value as { qty?: number }).qty! > 0
            ? { success: true }
            : {
                success: false,
                error: {
                  issues: [
                    { path: ['qty'], message: 'Quantity must be positive' },
                  ],
                },
              },
      };
      s.validators = { cart: warStepperSchemaAdapter(schema) };
      button('Next', async () => {
        log(`moved: ${await s.next()}`);
        log(s.getErrors());
      });
      button('Set qty 2', () => s.setValue('cart', { qty: 2 }));
    },
    code: "const { warStepperSchemaAdapter } = await import('@warlockcode/warui');\nconst schema = { safeParse: (value: unknown) => (value as { qty?: number }).qty! > 0 ? { success: true } : { success: false, error: { issues: [{ path: ['qty'], message: 'Quantity must be positive' }] } } };\ns.validators = { cart: warStepperSchemaAdapter(schema) };\nbutton('Next', async () => { log(`moved: ${await s.next()}`); log(s.getErrors()); });\nbutton('Set qty 2', () => s.setValue('cart', { qty: 2 }));",
  },
);
