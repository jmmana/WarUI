import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F20',
  title: 'Reflow, zoom and text-spacing resilience',
  expected:
    'At 320px, headers wrap and there is no horizontal scroll. Text-spacing overrides cause no clipping. If truncate is chosen, the full text is still available as the accessible name and through a tooltip on focus.',
  controls: [],
});
