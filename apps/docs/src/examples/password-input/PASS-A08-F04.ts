import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F04',
  'Vue integration',
  'Bind props and listen to the emitted change.',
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
      vue: '<WarPasswordInput revealable name="password" @war-change="onChange" />',
    },
  },
);
