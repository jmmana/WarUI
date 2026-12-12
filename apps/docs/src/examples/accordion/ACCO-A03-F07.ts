import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F07',
  title: 'Custom trigger element',
  expected:
    'Only the marked element toggles; non-button triggers support Enter and Space.',
  controls: [],
  markup: () =>
    ['Product A', 'Product B', 'Product C']
      .map(
        (name, i) =>
          `<war-accordion-item value="p${i}" header="${name}" trigger-zone="custom"><span slot="header">${name} <button war-accordion-trigger>See specs</button></span><p slot="panel">Product specifications</p></war-accordion-item>`,
      )
      .join(''),
});
