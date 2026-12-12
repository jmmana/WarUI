import { warMasonryExample } from '../../lib/masonry-example.js';
import {
  auditMasonryAccessibility,
  masonryAtMatrix,
  masonryKnownDifferences,
} from '@warlockcode/warui';

export default warMasonryExample(
  'MSNRY-A05-F15',
  'Concurrent assistive-technology compatibility',
  'The masonry uses plain semantic HTML and ARIA, with no screen-reader or browser branches. The declared support matrix, the known differences and a DOM audit of the contract are shown; the screen readers themselves are not run by the repository.',
  {
    attributes: [],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(
        masonryAtMatrix
          .map((t) => `${t.screenReader} + ${t.browser} (${t.platform})`)
          .join('\n'),
      );
      button('Audit markup', () => {
        const findings = auditMasonryAccessibility(s);
        log(
          findings.length
            ? findings
            : 'no findings: same markup for every screen reader',
        );
      });
      button('Known differences', () => log(masonryKnownDifferences));
      button('Break it, then audit', () => {
        s.querySelector('[data-key]')?.setAttribute('aria-hidden', 'true');
        log(auditMasonryAccessibility(s).map((f) => f.rule));
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(masonryAtMatrix.map((t) => t.screenReader + ' + ' + t.browser + ' (' + t.platform + ')').join('\\n'));\nbutton('Audit markup', () => { const f = auditMasonryAccessibility(s); log(f.length ? f : 'no findings: same markup for every screen reader'); });\nbutton('Known differences', () => log(masonryKnownDifferences));\nbutton('Break it, then audit', () => { s.querySelector('[data-key]')?.setAttribute('aria-hidden', 'true'); log(auditMasonryAccessibility(s).map((x) => x.rule)); });",
  },
);
