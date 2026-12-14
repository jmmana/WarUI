import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F07',
  title: 'Trusted Types integration',
  description: 'Parse markup through a named Trusted Types policy.',
  expectedBehavior:
    'Where Trusted Types exists the markup is parsed through the policy; elsewhere the same code works unchanged.',

  code: "createToaster({ trustedTypesPolicyName: 'war-toast', contentMode: 'html' });",
  run({ toast, button, log, create, toasterId }) {
    create({ id: toasterId, trustedTypesPolicyName: 'war-toast-demo' });
    button('Show', () => {
      const supported = 'trustedTypes' in globalThis;
      toast('<b>Parsed</b> through a policy', { contentMode: 'html' });
      log(`Trusted Types available: ${supported}`);
    });
  },
});
