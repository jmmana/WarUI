import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F04',
  'Memory and cleanup',
  'Removing the element releases timers, listeners and observers; it can be re-attached.',
  {
    setup: async ({ s, stage, log, button, make, show }) => {
      const { WarTour } = await import('@warlockcode/warui');
      show();
      button('Remove', () => {
        s.remove();
        log(
          `pending timers ${s.pendingTimers}, ${JSON.stringify(WarTour.getSharedObserverStats())}`,
        );
      });
      button('Re-attach', () => {
        stage.append(s);
        log(WarTour.getSharedObserverStats());
      });
      button('100 cycles', () => {
        for (let i = 0; i < 100; i++) {
          const node = make();
          node.remove();
        }
        log(WarTour.getSharedObserverStats());
      });
    },
    code: "const { WarTour } = await import('@warlockcode/warui');\nshow();\nbutton('Remove', () => { s.remove(); log(`pending timers ${s.pendingTimers}, ${JSON.stringify(WarTour.getSharedObserverStats())}`); });\nbutton('Re-attach', () => { stage.append(s); log(WarTour.getSharedObserverStats()); });\nbutton('100 cycles', () => { for (let i = 0; i < 100; i++) { const node = make(); node.remove(); } log(WarTour.getSharedObserverStats()); });",
  },
);
