import { warSpeedDialExample } from '../../lib/speed-dial-example.js';
import { auditSpeedDial } from '../../lib/speed-dial-a09.js';

export default warSpeedDialExample(
  'SPEE-A09-F07',
  'Automated axe-core WCAG 2.2 AA verification across states & themes',
  'Closed, open with labels and disabled dials in light and dark are on this page; the repository Playwright test runs axe-core (wcag2a, wcag2aa, wcag21aa, wcag22aa) over all of them.',
  {
    setup: async ({ d, stage, make, button, log, doc }) => {
      const open = make({ 'static-labels': '', label: 'Open, labelled' });
      open.setAttribute('data-theme', 'dark');
      open.openDial();
      const disabled = make({ disabled: '', label: 'Disabled' });
      d.setAttribute('data-theme', 'light');
      d.setAttribute('data-audit', 'closed-light');
      open.setAttribute('data-audit', 'open-dark');
      disabled.setAttribute('data-audit', 'disabled');
      stage.setAttribute('role', 'group');
      stage.setAttribute('aria-label', 'Speed dial states');
      void doc;
      button('Run Accessibility Audit', async () => {
        for (const dial of [d, open, disabled]) {
          await dial.updateComplete;
          const problems = auditSpeedDial(dial);
          log(
            `${dial.getAttribute('data-audit')}: ${problems.length} violations${problems.length ? ` (${problems.join('; ')})` : ''}`,
          );
        }
      });
    },
    code: "import AxeBuilder from '@axe-core/playwright';\n\nconst results = await new AxeBuilder({ page })\n  .include('war-speed-dial')\n  .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])\n  .analyze();\nexpect(results.violations).toEqual([]);",
  },
);
