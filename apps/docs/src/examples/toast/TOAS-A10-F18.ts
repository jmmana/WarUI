import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F18',
  title: 'Style isolation, CSP nonces and theming across hosts',
  description:
    'Styles work in shadow DOM, under a strict CSP and next to host CSS.',
  expectedBehavior:
    'Choose the style strategy. adopted uses constructable stylesheets, link loads a stylesheet with the nonce, none leaves the toast unstyled for your own CSS.',
  controls: [
    choice('strategy', 'styleStrategy', 'adopted', ['adopted', 'link', 'none']),
  ],
  code: '<war-toaster style-strategy="link" style-href="/toast.css" nonce="abc123"></war-toaster>',
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      styleStrategy: string;
      styleHref?: string;
      nonce: string;
    };
    toaster.styleStrategy = String(values.strategy);
    toaster.styleHref = '/toast.css';
    toaster.nonce = 'abc123';
    button('Fire toast', () => toast('Styled', { duration: 3000 }));
    button('Inspect', () => {
      const link = region.shadowRoot?.querySelector('link');
      log(
        `strategy ${toaster.styleStrategy}; link: ${link ? link.getAttribute('href') : 'none'}; unstyled: ${region.hasAttribute('unstyled')}`,
      );
    });
  },
});
