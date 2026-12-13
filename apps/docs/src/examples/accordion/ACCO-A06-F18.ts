import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F18',
  title: 'Focus preservation on dynamic changes',
  expected:
    'After removal, focus moves according to focusOnRemove. Programmatic toggles and reorders keep focus on the same logical item.',
  controls: [],
});
