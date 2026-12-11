import { selectFlakinessCheck } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F24',
  'Flakiness detector: repeated-run determinism check',
  'Runs a script with jitter and compares results.',
  {
    attributes: [
      ['label', 'Flakiness detector: repeated-run determinism check'],
    ],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () =>
        JSON.stringify([
          await selectFlakinessCheck(async (j) => (j() < 2 ? 'same' : 'x'), 10),
          await selectFlakinessCheck(async (j) => String(j()), 10),
        ]))().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
