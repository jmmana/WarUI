import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F24',
  'Lazy-loaded tree children',
  "loadChildren fetches a branch's children on its first expand.",
  [['hasChildrenField', 'lazy']],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.treeData = [{ id: 'r', name: 'Root', lazy: true }];
      f.loadChildren = () =>
        new Promise((resolve) =>
          setTimeout(() => resolve([{ id: 'k', name: 'Loaded child' }]), 400),
        );
    },
  },
);
