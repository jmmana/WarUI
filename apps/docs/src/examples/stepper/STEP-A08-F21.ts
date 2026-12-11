import {
  warStepperWcagCriteria,
  warStepperAuditHooks,
} from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F21',
  'Accessibility audit evidence',
  'All 55 WCAG 2.2 A/AA criteria require evidence. An automated result alone is not a conformance claim.',
  {
    setup: ({ s, log, button, el }) => {
      const table = el('table');
      table.append(el('caption', 'WCAG 2.2 A/AA: manual verification pending'));
      const header = el('tr');
      header.append(
        el('th', 'Criterion', { scope: 'col' }),
        el('th', 'Evidence status', { scope: 'col' }),
      );
      table.append(header);
      for (const criterion of warStepperWcagCriteria) {
        const row = el('tr');
        row.append(
          el('th', criterion, { scope: 'row' }),
          el('td', 'Not verified — manual protocol required'),
        );
        table.append(row);
      }
      s.after(table);
      button('Inspect audit hooks', async () => {
        await s.updateComplete;
        if (s.shadowRoot) warStepperAuditHooks(s.shadowRoot, true);
        log(
          `${s.shadowRoot?.querySelectorAll('[data-war-a11y-test]').length ?? 0} audit hooks. Run the local axe browser harness; no conformance claimed.`,
        );
      });
    },
    code: 'const report = await warStepperRunAudit(stepper, locallyBundledAxe); // Manual testing remains required',
  },
);
