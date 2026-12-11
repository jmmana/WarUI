import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A13-F08',
  title: 'CSS parts and slots catalog',
  description:
    'Stable `part` names (`base`, `header`, `label`, `actions`, `status`, `body`, `gutter`, `line-number`, `code`, `line`, `footer`, `diagnostic`, `copy-button`, `search`, `collapse-toggle`) and slots are documented in the Custom Elements Manifest. Parts are a public contract, versioned like properties.',
  expectedBehavior:
    'Each part is styled by a `::part()` rule in the demo stylesheet.',
  controls: [],
  code: samples.reference,
  attributes: [['label', 'Themed SQL']],
});
