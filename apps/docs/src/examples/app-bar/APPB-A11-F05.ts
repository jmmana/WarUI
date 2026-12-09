import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A11-F05',
  'Fault-tolerant data',
  'Broken entries are skipped.',
  {
    setup: ({ bar }) => {
      bar.items = [
        null,
        { id: 'ok', label: 'Valid' },
        { id: 'bad' },
      ] as unknown as typeof bar.items;
      bar.actions = 'nonsense' as unknown as typeof bar.actions;
      bar.breadcrumbs = [
        undefined,
        { label: 'Home' },
      ] as unknown as typeof bar.breadcrumbs;
    },
    code: "bar.items = [null, { id: 'ok', label: 'Valid' }, { id: 'bad' }] as unknown as typeof bar.items;\nbar.actions = 'nonsense' as unknown as typeof bar.actions;\nbar.breadcrumbs = [undefined, { label: 'Home' }] as unknown as typeof bar.breadcrumbs;",
  },
);
