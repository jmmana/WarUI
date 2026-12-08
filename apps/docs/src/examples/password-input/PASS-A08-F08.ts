import type { WarPasswordInputChangeDetail } from '@warlockcode/warui';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F08',
  'Typed API and events',
  'Detail types are exported by the package.',
  {
    attributes: [['minlength', '8']],
    setup: ({ field, log }) =>
      field.addEventListener('war-change', (event) => {
        const detail: WarPasswordInputChangeDetail = (
          event as CustomEvent<WarPasswordInputChangeDetail>
        ).detail;
        log(
          `valid=${detail.valid} score=${detail.score} filled=${detail.filled}`,
        );
      }),
    sources: {
      react:
        'onChange={(event: CustomEvent<WarPasswordInputChangeDetail>) => save(event.detail.valid)}',
    },
  },
);
