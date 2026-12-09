import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F06',
  'Event-based triggers',
  'A host event starts a tour, up to a limit.',
  {
    setup: ({ s, log, button }) => {
      s.register('first-item', {
        steps: [{ title: 'You created your first item' }],
      });
      s.triggers = [{ event: 'item-created', tour: 'first-item', max: 1 }];
      button('Create item', () =>
        log(s.notify('item-created') ? 'tour started' : 'no nagging'),
      );
      button('Close', () => s.stop());
    },
    code: "s.register('first-item', { steps: [{ title: 'You created your first item' }] });\ns.triggers = [{ event: 'item-created', tour: 'first-item', max: 1 }];\nbutton('Create item', () => log(s.notify('item-created') ? 'tour started' : 'no nagging'));\nbutton('Close', () => s.stop());",
  },
);
