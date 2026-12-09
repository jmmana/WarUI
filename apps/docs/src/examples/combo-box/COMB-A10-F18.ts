import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F18',
  'Scoped and nested theme overrides',
  'Overrides on a wrapper apply only to the fields inside it.',
  [],
  {
    setup: (box) => {
      const scope = box.ownerDocument.createElement('div');
      scope.style.cssText =
        '--war-color-border:var(--war-color-danger);--war-radius-md:0';
      const outer = box.cloneNode() as typeof box;
      outer.options = countries;
      queueMicrotask(() => {
        box.before(outer, scope);
        scope.append(box);
      });
    },
  },
);
