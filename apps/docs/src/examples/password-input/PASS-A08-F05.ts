import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F05',
  'Blazor integration',
  'Set parameters on the generated component.',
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
      blazor: '<WarPasswordInput Revealable="true" Name="password" />',
    },
  },
);
