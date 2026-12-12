import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F14',
  title: 'Observed panel height',
  expected:
    'A shared ResizeObserver follows content changes. Once mode keeps its first measurement until remeasure is called. Observation stops after close.',
  controls: [
    check('observe', 'Observe resizing', true),
    check('animate', 'Animate height changes', true),
  ],
  attributes: (v) => [
    ['expand-mode', 'multiple'],
    ['measure-strategy', v.observe ? 'resize-observer' : 'once'],
    ['height-transition', v.animate ? 'auto-animate' : 'instant'],
  ],
  setup: (accordion, _v, log, button) => {
    button('Add content', () => {
      const panel = accordion.querySelector('[slot="panel"]');
      panel?.append(
        document.createTextNode(
          ' Additional content that wraps as the available width changes.',
        ),
      );
    });
    button('Remeasure', () => accordion.remeasure());
    accordion.addEventListener('war-content-resize', () =>
      log('Content height updated'),
    );
  },
});
