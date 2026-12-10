import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F01',
  title: 'Text-only message rendering by default',
  description: 'Markup in messages stays text.',
  expectedBehavior:
    'The log shows zero image elements even though the text contains one.',
  code: "toast('<img src=x onerror=alert(1)>');",
  run({ toast, region, button, log }) {
    button('Send markup', () => {
      toast('<img src=x onerror=alert(1)>', { duration: 60000 });
      setTimeout(
        () =>
          log(
            `img elements: ${region.shadowRoot!.querySelectorAll('img').length}`,
          ),
        80,
      );
    });
  },
});
