import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F08',
  'Highlight strategies and custom highlighter',
  'highlighter returns the match ranges, so highlighting can follow server ranking.',
  [['highlight', true]],
  {
    setup: (f) => {
      f.options = ['New York City', 'São Paulo', 'Nairobi'];
      f.highlighter = (label, q) =>
        [...q.toLowerCase()].flatMap((c) => {
          const at = label.toLowerCase().indexOf(c);
          return at < 0 ? [] : [[at, at + 1] as [number, number]];
        });
    },
  },
);
