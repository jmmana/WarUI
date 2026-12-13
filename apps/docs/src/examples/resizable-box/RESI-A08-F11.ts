import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F11',
  'Multi-window, popout and iframe support',
  'The box keeps working after moving into another document.',
  {
    setup: async ({ s, log, button }) => {
      await s.updateComplete;
      button('Adopt into a secondary document', async () => {
        const other =
          s.ownerDocument.implementation.createHTMLDocument('popout');
        other.body.append(other.adoptNode(s));
        await s.updateComplete;
        s.setSize(260, 150);
        log(`ownerDocument is secondary: ${s.ownerDocument === other}`);
      });
    },
    code: 'other.body.append(other.adoptNode(s));',
  },
);
