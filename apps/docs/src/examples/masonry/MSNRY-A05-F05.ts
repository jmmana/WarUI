import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F05',
  'Skip links and landmark structure',
  'skipLink adds a link that jumps past a long masonry, and the list keeps its role and label.',
  {
    attributes: [
      ['skip-link', ''],
      ['label', 'Photo cards'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const link = s.shadowRoot.querySelector('.skip');
      log(`skip link: ${link?.textContent}`);
      button('Activate skip link', () => {
        link?.click();
        log(`focus in ${s.shadowRoot.activeElement?.id}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst link = s.shadowRoot.querySelector('.skip');\nlog(`skip link: ${link?.textContent}`);\nbutton('Activate skip link', () => { link?.click(); log(`focus in ${s.shadowRoot.activeElement?.id}`); });",
  },
);
