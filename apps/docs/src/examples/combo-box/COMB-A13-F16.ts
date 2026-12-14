import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { livePanel } from '../../lib/combo-panels.js';
import { choice } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A13-F16',
  'CSP-Safe Operation: No Inline Styles, No eval, Trusted Types',
  'The component positions the popup through CSSOM setters, builds highlights from DOM nodes and takes its stylesheet adopted, from a nonce style element, or not at all.',
  [['virtual-scroll', true]],
  {
    controls: [
      choice('injection', 'styleInjection', 'adopted', [
        'adopted',
        'nonce-style-element',
        'none',
      ]),
    ],
    setup: (box, values) => {
      box.styleInjection = String(
        values.injection,
      ) as typeof box.styleInjection;
      box.nonce = 'docs-nonce';
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change', 'war-filter-change'], (b) =>
        b.cspReport(),
      ),
  },
);
