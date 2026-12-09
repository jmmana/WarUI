import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F06',
  'Deterministic lifecycle cleanup & timer/observer disposal (disconnectedCallback)',
  'Removing the carousel clears its timers and observers.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
    ],
    setup: ({ s, stage, log, button }) => {
      s.autoplay = true;
      button('Count', () => log(`timers ${s.pendingTimers}`));
      button('Remove', () => {
        s.remove();
        log(`removed: timers ${s.pendingTimers}`);
      });
      button('Add again', async () => {
        stage.append(s);
        await s.updateComplete;
        log(`timers ${s.pendingTimers}`);
      });
    },
    code: "s.autoplay = true;\nbutton('Count', () => log(`timers ${s.pendingTimers}`));\nbutton('Remove', () => { s.remove(); log(`removed: timers ${s.pendingTimers}`); });\nbutton('Add again', async () => { stage.append(s); await s.updateComplete; log(`timers ${s.pendingTimers}`); });",
  },
);
