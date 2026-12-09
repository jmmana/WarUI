import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F12',
  title: 'Bidirectional text isolation',
  description: 'Each message picks its own direction.',
  expectedBehavior: 'Arabic text runs right-to-left in a left-to-right region.',
  code: '/* title and description carry dir=auto */',
  run({ toast, region, button, log }) {
    button('Mixed text', () => {
      const id = toast('مرحبا Warlock 123', {
        description: 'Hello مرحبا',
        duration: 60000,
      }).id;
      setTimeout(() => {
        const title = region.shadowRoot!.querySelector(
          `[data-toast-id="${id}"] [part=title]`,
        );
        log(`title dir=${title?.getAttribute('dir')}`);
      }, 80);
    });
  },
});
