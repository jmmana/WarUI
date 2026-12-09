import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F03',
  'Focus management',
  'Focus moves into the viewer, stays on its controls and returns to the opener.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, doc, log }) => {
      const where = () =>
        s.isConnected &&
        log(
          `focus: ${s.shadowRoot!.activeElement?.getAttribute('aria-label') ?? doc.activeElement?.textContent}`,
        );
      s.addEventListener('war-open', () => setTimeout(where, 100));
      s.addEventListener('war-close', () => setTimeout(where, 100));
    },
    code: "const where = () => s.isConnected && log(`focus: ${s.shadowRoot!.activeElement?.getAttribute('aria-label') ?? doc.activeElement?.textContent}`);\ns.addEventListener('war-open', () => setTimeout(where, 100));\ns.addEventListener('war-close', () => setTimeout(where, 100));",
  },
);
