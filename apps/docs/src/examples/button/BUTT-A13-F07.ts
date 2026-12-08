import type { WarButton } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A13-F07',
  title: 'Toggle-Flow Test Helpers',
  description:
    'verifyWarButtonToggle activates a toggle twice and checks aria-pressed.',
  tag: 'war-button',
  markup: '<war-button pressed="false">Bold</war-button>',
  code: 'await verifyWarButtonToggle(button);',
  actions: [
    [
      'verifyWarButtonToggle()',
      async (element) => {
        const { verifyWarButtonToggle } = await import('@warlockcode/warui');
        return JSON.stringify(
          await verifyWarButtonToggle(element as WarButton),
        );
      },
    ],
  ],
});
