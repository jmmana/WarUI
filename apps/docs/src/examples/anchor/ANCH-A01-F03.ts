import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F03',
  'Target resolution',
  'Each link resolves to an element; a missing one is reported, not fatal.',
  {
    setup: async ({ d, log, button }) => {
      d.items = [
        ...(d.items ?? []),
        { id: 'nowhere', label: 'Missing section' },
        { id: 'ref', label: 'By selector', target: '[id="reference"]' },
      ];
      button('goTo("nowhere")', async () =>
        log(`found: ${await d.goTo('nowhere')}`),
      );
    },
    code: "d.items = [...(d.items ?? []), { id: 'nowhere', label: 'Missing section' }, { id: 'ref', label: 'By selector', target: '[id=\"reference\"]' }];\nbutton('goTo(\"nowhere\")', async () => log(`found: ${await d.goTo('nowhere')}`));",
  },
);
