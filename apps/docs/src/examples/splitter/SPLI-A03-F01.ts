import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F01',
  'Saved layouts and restore',
  'persist-key stores the layout in this browser and restores it for a new splitter.',
  {
    setup: ({ s, stage, log, button, make }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.persistKey = `demo-${stage.className}`;
      button('Move and save', async () => {
        s.nudge(0, 90);
        await s.updateComplete;
        sizes();
      });
      button('Create a new splitter', async () => {
        const again = make({ 'persist-key': s.persistKey });
        await again.updateComplete;
        await new Promise((done) => setTimeout(done, 100));
        log(`restored: ${again.getState().percent.join('% | ')}%`);
      });
      button('Forget', () => {
        s.clearSaved();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.persistKey = `demo-${stage.className}`;\nbutton('Move and save', async () => { s.nudge(0, 90); await s.updateComplete; sizes(); });\nbutton('Create a new splitter', async () => { const again = make({ 'persist-key': s.persistKey }); await again.updateComplete; await new Promise((done) => setTimeout(done, 100)); log(`restored: ${again.getState().percent.join('% | ')}%`); });\nbutton('Forget', () => { s.clearSaved(); });",
  },
);
