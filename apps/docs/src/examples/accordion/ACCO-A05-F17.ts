import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F17',
  title: 'Virtualization with Variable Heights and Expanded Panels',
  expected:
    'Expanding a panel above the viewport does not shift the visible items when anchoring is on, and the content jumps when it is off. scrollToItem lands accurately, even on unmeasured items, after a correction pass. Expanding 100 random items k',
  controls: [],
});
