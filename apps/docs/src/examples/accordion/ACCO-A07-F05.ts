import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F05',
  title: 'Direction-aware keyboard navigation',
  expected:
    'In horizontal RTL mode, ArrowLeft moves focus to the next item and ArrowRight moves to the previous one. In vertical mode, Up and Down behave the same in both directions. The log shows each key pressed and the index of the focused header.',
  controls: [],
});
