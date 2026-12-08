import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F10',
  'Touch & pointer gesture handling without accidental double-fires',
  'A double tap while an action runs does not run it twice.',
  {
    setup: ({ d, log, button }) => {
      let runs = 0;
      d.primaryAction = () => {
        log(`run ${++runs}`);
        return new Promise((done) => setTimeout(done, 1200));
      };
      button('Fire twice', () => {
        void d.runPrimary();
        void d.runPrimary();
      });
    },
    code: "let runs = 0;\nd.primaryAction = () => { log(`run ${++runs}`); return new Promise((done) => setTimeout(done, 1200)); };\nbutton('Fire twice', () => { void d.runPrimary(); void d.runPrimary(); });",
  },
);
