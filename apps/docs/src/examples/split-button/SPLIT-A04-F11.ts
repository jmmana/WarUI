import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F11',
  'Contextual menu item visibility predicate (hidden / visibleWhen)',
  'hidden and visibleWhen decide which entries show for the context.',
  {
    setup: ({ d, button }) => {
      d.context = { role: 'viewer' };
      d.visibleWhen = (item, context) =>
        item.id !== 'discard' || (context as { role: string }).role === 'owner';
      button('Viewer', () => {
        d.context = { role: 'viewer' };
        void d.show();
      });
      button('Owner', () => {
        d.context = { role: 'owner' };
        void d.show();
      });
    },
    code: "d.context = { role: 'viewer' };\nd.visibleWhen = (item, context) => item.id !== 'discard' || (context as { role: string }).role === 'owner';\nbutton('Viewer', () => { d.context = { role: 'viewer' }; void d.show(); });\nbutton('Owner', () => { d.context = { role: 'owner' }; void d.show(); });",
  },
);
