import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F03',
  'Angular integration',
  'Bind inputs and outputs of the standalone wrapper.',
  {
    attributes: [
      ['revealable', true],
      ['name', 'password'],
    ],
    setup: ({ field, log }) =>
      field.addEventListener('war-change', () =>
        log(describe(field.diagnostics())),
      ),
    sources: {
      angular:
        '<war-password-input-angular [revealable]="true" name="password" (warChange)="onChange($event)" />',
    },
  },
);
