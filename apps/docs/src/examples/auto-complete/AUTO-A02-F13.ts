import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F13',
  'Observable / subscribable sources',
  'A subscribable pushes new results; the open list updates live.',
  [['debounce', '0']],
  {
    setup: (f) => {
      let n = 0;
      f.dataSource = {
        subscribe: (o: { next: (v: string[]) => void }) => {
          const t = setInterval(
            () => o.next([`Live ${++n}`, `Live ${n + 1}`]),
            1500,
          );
          return { unsubscribe: () => clearInterval(t) };
        },
      } as never;
    },
  },
);
