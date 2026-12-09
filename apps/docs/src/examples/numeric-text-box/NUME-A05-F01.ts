import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A05-F01',
  'Native form participation',
  'The value is sent with the form in the chosen format.',
  {
    fields: [
      [
        ['label', 'Price'],
        ['name', 'price'],
        ['value', '12.5'],
        ['decimals', '2'],
        ['submit-format', 'minor'],
      ],
    ],
    actions: [
      [
        'Submit form',
        (f) => {
          const form = f[0]!.closest('form') ?? document.createElement('form');
          if (!form.isConnected) {
            f[0]!.before(form);
            form.append(f[0]!);
          }
          form.dataset.sent = String(new FormData(form).get('price'));
        },
      ],
      [
        'Reset form',
        (f) => (f[0]!.closest('form') as HTMLFormElement | null)?.reset(),
      ],
    ],
    readout: (f) =>
      `sent: ${(f[0]!.closest('form') as HTMLFormElement | null)?.dataset.sent ?? 'press Submit'}`,
  },
);
