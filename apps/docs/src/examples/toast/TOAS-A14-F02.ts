import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F02',
  title: 'Text-only treatment for every string slot',
  description: 'Description and labels are text too.',
  expectedBehavior: 'No slot turns markup into elements.',
  code: "toast('Title', { description: '<b>bold</b>', closeLabel: '<i>x</i>' });",
  run({ toast, region, button, log }) {
    button('Send markup', () => {
      toast('<u>Title</u>', {
        description: '<b>bold</b>',
        closeLabel: '<i>close</i>',
        duration: 60000,
      });
      setTimeout(
        () =>
          log(
            `markup elements: ${region.shadowRoot!.querySelectorAll('b, i, u').length}`,
          ),
        80,
      );
    });
  },
});
