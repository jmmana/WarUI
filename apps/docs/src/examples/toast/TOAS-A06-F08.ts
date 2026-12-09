import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F08',
  title: 'Layout-Shift-Free Stacking',
  description: 'Toasts float over the page without moving it.',
  expectedBehavior: 'The paragraph below never shifts as toasts come and go.',
  code: "toast('No layout shift');",
  run({ toast, region, button, log }) {
    const text = region.ownerDocument.createElement('p');
    text.textContent = 'This text must not move.';
    region.before(text);
    button('Add toast', () => {
      const top = text.getBoundingClientRect().top;
      toast('Floating', { duration: 3000 });
      setTimeout(
        () => log(`text moved ${text.getBoundingClientRect().top - top}px`),
        300,
      );
    });
  },
});
