import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F05', {
  title: 'Many instances on one page',
  text: 'Fifty groups share one resize observer and create it only if needed.',
  props: { breakpoint: 300 },
  setup({ element, sibling }) {
    for (let i = 1; i <= 49; i += 1)
      sibling(`Row ${i}`, { variant: 'segmented', breakpoint: 300 });
    element.label = 'Row 50';
  },
});
