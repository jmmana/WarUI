import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F01',
  title: 'Design tokens exposed as CSS custom properties',
  expected:
    'Spacing, color and motion come from --war-* tokens that you can override.',
  controls: [],
  setup: (accordion, _values, log) => {
    accordion.style.setProperty('--war-color-border', 'currentColor');
    log('--war-color-border overridden on the accordion');
  },
});
