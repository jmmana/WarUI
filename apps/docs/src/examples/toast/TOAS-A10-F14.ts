import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F14',
  title: 'HTTP and fetch error interceptor recipe',
  description: 'Turn failed requests into toasts.',
  expectedBehavior:
    'A failed request shows one error toast with a retry action.',
  code: 'const response = await fetch(url);\nif (!response.ok) toast.error(`Request failed: ${response.status}`);',
  run({ toast, region, button, log }) {
    const failing = async () => {
      throw new Error('503 Service Unavailable');
    };
    const call = (): void => {
      void failing().catch((error: Error) =>
        toast.error(error.message, {
          id: 'http-error',
          duration: 60000,
          action: { id: 'retry', label: 'Retry', onClick: () => call() },
        }),
      );
    };
    button('Failing request', call);
  },
});
