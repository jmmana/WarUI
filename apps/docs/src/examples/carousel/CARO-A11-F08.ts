import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F08',
  'Deterministic testing hooks (data-war-* state attributes & WarUITestMode)',
  'State is readable from data-war attributes, and test mode switches motion off.',
  {
    setup: async ({ s, log, button }) => {
      const { WarUITestMode } = await import('@warlockcode/warui');
      const read = () =>
        log(
          `index ${s.getAttribute('data-war-index')}, count ${s.getAttribute('data-war-count')}, state ${s.getAttribute('data-war-state')}`,
        );
      button('Read', read);
      button('Next', async () => {
        s.next();
        await s.updateComplete;
        read();
      });
      button('Motion off for tests', () => {
        s.motion = 'reduce';
        log(`test mode available: ${typeof WarUITestMode}`);
      });
    },
    code: "const { WarUITestMode } = await import('@warlockcode/warui');\nconst read = () => log(`index ${s.getAttribute('data-war-index')}, count ${s.getAttribute('data-war-count')}, state ${s.getAttribute('data-war-state')}`);\nbutton('Read', read);\nbutton('Next', async () => { s.next(); await s.updateComplete; read(); });\nbutton('Motion off for tests', () => { s.motion = 'reduce'; log(`test mode available: ${typeof WarUITestMode}`); });",
  },
);
