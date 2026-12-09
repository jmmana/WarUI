import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F05',
  title: 'Labelled close control',
  description: 'Name the close button after what it closes.',
  expectedBehavior: 'The close button is announced as Close upload notice.',
  code: "toast('Upload done', { closeLabel: 'Close upload notice' });",
  run({ toast, region, button, log }) {
    button('Show toast', () => {
      toast('Upload done', {
        closeLabel: 'Close upload notice',
        duration: 8000,
      });
      setTimeout(
        () =>
          log(
            `label: ${region.shadowRoot!.querySelector('[part=close]')?.getAttribute('aria-label')}`,
          ),
        200,
      );
    });
  },
});
