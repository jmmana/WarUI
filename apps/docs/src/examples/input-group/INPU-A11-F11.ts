import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F11',
  'Deterministic output and fake time',
  'A fixed clock and locale give the same output every run.',
  {
    attributes: [
      ['label', 'Deterministic'],
      ['locale', 'en-US'],
    ],
    setup: ({ g, log, button }) => {
      g.clock = () => 0;
      button('Run twice', () => {
        const run = () => {
          g.setValue('1');
          return JSON.stringify([g.formatted(1234.5), g.eventLog.at(-1)]);
        };
        const first = run();
        const second = run();
        log(first);
        log(`identical: ${first === second}`);
      });
    },
    code: "g.clock = () => 0;\nbutton('Run twice', () => { const run = () => { g.setValue('1'); return JSON.stringify([g.formatted(1234.5), g.eventLog.at(-1)]); }; const first = run(); const second = run(); log(first); log(`identical: ${first === second}`); });",
  },
);
