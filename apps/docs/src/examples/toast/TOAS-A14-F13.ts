import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F13',
  title: 'Bidi and invisible-character normalisation',
  description: 'Text overrides and zero-width characters are removed.',
  expectedBehavior: 'The shown text has fewer characters than the input.',
  code: "toast('pay\\u202Etxt.exe\\u200B');",
  run({ toast, region, button, log }) {
    button('Spoofed name', () => {
      const input = 'invoice\u202Efdp.exe\u200B';
      const handle = toast(input, { duration: 60000 });
      const shown = toast.getAll().find((t) => t.id === handle.id)!.message;
      log(`input ${input.length} chars, shown ${String(shown).length} chars`);
    });
  },
});
