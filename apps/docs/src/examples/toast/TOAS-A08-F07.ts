import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F07',
  title: 'Direction detection and dir inheritance',
  description: 'The region follows the page or element direction.',
  expectedBehavior: 'Setting dir to rtl flips the region and reports it.',
  code: "region.setAttribute('dir', 'rtl');",
  run({ toast, region, button, log }) {
    toast('Direction demo', { duration: 60000 });
    for (const dir of ['ltr', 'rtl'])
      button(dir, () => {
        region.setAttribute('dir', dir);
        setTimeout(
          () =>
            log(
              `${dir}: region dir=${region.shadowRoot!.querySelector('[part=region]')!.getAttribute('dir')}`,
            ),
          200,
        );
      });
  },
});
