import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F13',
  title: 'Custom test matchers',
  description: 'Readable assertions for toasts.',
  expectedBehavior:
    'The matchers return pass and a message; setupWarToastMatchers(expect) registers them.',

  code: 'setupWarToastMatchers(expect);\nexpect(handle).toBeOpenToast();',
  run({ toast, button, log }) {
    button('Run matchers', async () => {
      const { toBeOpenToast, toHaveToastVariant, toHaveBeenDismissedWith } =
        await import('@warlockcode/warui');
      const handle = toast('Matcher demo', {
        variant: 'outlined',
        duration: 0,
      });
      log(`toBeOpenToast: ${toBeOpenToast(handle).pass}`);
      log(
        `toHaveToastVariant(outlined): ${toHaveToastVariant(toast as never, handle.id, 'outlined').pass}`,
      );
      handle.dismiss({ reason: 'user' });
      log(
        `toHaveBeenDismissedWith(user): ${(await toHaveBeenDismissedWith(handle, 'user')).pass}`,
      );
    });
  },
});
