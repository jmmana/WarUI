import type { WarButton } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A08-F22',
  title: 'WCAG 2.2 AA conformance summary for WarButton',
  description:
    'Runs the local audit for name, label in name, target size and role, then measures contrast per state.',
  tag: 'war-button',
  markup:
    '<war-button variant="solid" intent="primary">Save changes</war-button>',
  code: 'const issues = await auditWarButtonA11y(button);\nconst contrast = await auditWarButtonContrast(button);',
  actions: [
    [
      'Audit this button',
      async (element) => {
        const { auditWarButtonA11y, auditWarButtonContrast } =
          await import('@warlockcode/warui');
        const button = element as WarButton;
        const issues = await auditWarButtonA11y(button);
        const contrast = await auditWarButtonContrast(button);
        return JSON.stringify({
          verdict: issues.length === 0 ? 'no issues found' : 'issues found',
          issues,
          contrast,
        });
      },
    ],
  ],
});
