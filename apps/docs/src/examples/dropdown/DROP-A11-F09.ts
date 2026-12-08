import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F09',
  'Race conditions and cancellation',
  'Slow early answers are aborted; only the newest shows.',
  {
    attributes: [['searchable', true]],
    setup: ({ drop, log }) => {
      drop.items = undefined;
      drop.cache = false;
      drop.loadItems = (query, signal) =>
        new Promise((done) => {
          signal.addEventListener('abort', () => log(`aborted "${query}"`));
          setTimeout(
            () =>
              done([{ id: query || 'all', label: `Answer for "${query}"` }]),
            query.length < 2 ? 1500 : 200,
          );
        });
    },
    code: 'drop.items = undefined;\ndrop.cache = false;\ndrop.loadItems = (query, signal) => new Promise((done) => {\n  signal.addEventListener(\'abort\', () => log(`aborted "${query}"`));\n  setTimeout(() => done([{ id: query || \'all\', label: `Answer for "${query}"` }]), query.length < 2 ? 1500 : 200);\n});',
  },
);
