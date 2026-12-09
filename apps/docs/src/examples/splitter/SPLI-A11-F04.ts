import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F04',
  'Memory and cleanup',
  'Removing the splitter releases timers and observers.',
  {
    setup: async ({ s, stage, log, button }) => {
      const { WarSplitter } = await import('@warlockcode/warui');
      button('Observers', () => log(WarSplitter.getSharedObserverStats()));
      button('Remove', () => {
        s.remove();
        log(`timers ${s.pendingTimers}`);
        log(WarSplitter.getSharedObserverStats());
      });
      button('Add again', () => {
        stage.append(s);
      });
    },
    code: "const { WarSplitter } = await import('@warlockcode/warui');\nbutton('Observers', () => log(WarSplitter.getSharedObserverStats()));\nbutton('Remove', () => { s.remove(); log(`timers ${s.pendingTimers}`); log(WarSplitter.getSharedObserverStats()); });\nbutton('Add again', () => { stage.append(s); });",
  },
);
