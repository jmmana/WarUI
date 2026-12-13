import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F18',
  title: 'Keyboard and Focus Management in Virtualized Lists',
  expected:
    'Pressing Home or End jumps to the first or last item, which renders it and focuses its header. Arrow keys move focus across range boundaries seamlessly. Scrolling the focused item away with the mouse keeps it rendered as a pinned off-range ',
  controls: [],
});
