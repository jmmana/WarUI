import { choice } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F14',
  title: 'Lazy panel rendering and retention',
  expected:
    'With lazy mount the panel is created on first open and kept; with unmount it is removed on close.',
  controls: [choice('mount', 'Mount', 'lazy', ['eager', 'lazy', 'unmount'])],
  markup: (v) =>
    faq({
      shipping: ` mount="${v.mount}"`,
      returns: ` mount="${v.mount}"`,
      warranty: ` mount="${v.mount}"`,
    }),
  setup: (accordion, _values, log) => {
    for (const name of ['content-mount', 'content-unmount'])
      accordion.addEventListener(`war-${name}`, (event) =>
        log(`${name}: ${(event as CustomEvent).detail.value}`),
      );
  },
});
