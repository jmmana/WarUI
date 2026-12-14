import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F03',
  'Commit, cancel and blur semantics',
  'escapeBehavior and blurBehavior decide whether Escape and blur revert or commit.',
  [
    ['escapeBehavior', 'revert'],
    ['blurBehavior', 'commit'],
  ],
  {
    setup: (f) => {
      f.options = [
        { id: 'ada', name: 'Ada Lovelace' },
        { id: 'grace', name: 'Grace Hopper' },
        { id: 'alan', name: 'Alan Turing' },
      ];
      f.textField = 'name';
      f.valueField = 'id';
    },
  },
);
