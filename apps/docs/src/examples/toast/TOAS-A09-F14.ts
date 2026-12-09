import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F14',
  title: '::part hooks for Shadow DOM rendering',
  description: 'Style shadow parts from your stylesheet.',
  expectedBehavior:
    'The title turns uppercase and the close button gets a border.',
  code: 'war-toaster::part(title) { text-transform: uppercase; }',
  run({ toast, region, button }) {
    const sheet = region.ownerDocument.createElement('style');
    const id = region.getAttribute('toaster-id');
    sheet.textContent = `war-toaster[toaster-id="${id}"]::part(title) { text-transform: uppercase; letter-spacing: 0.1em; } war-toaster[toaster-id="${id}"]::part(close) { border: 1px solid; }`;
    region.before(sheet);
    button('Show toast', () =>
      toast('Styled through parts', { duration: 6000 }),
    );
  },
});
