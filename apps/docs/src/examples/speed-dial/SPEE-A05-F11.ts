import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F11',
  'Focus trap safety when tabbing past the last action item',
  'Tabbing past the last action leaves the dial instead of trapping focus.',
  {
    setup: ({ d, stage, button, el }) => {
      button('Open, then keep pressing Tab', () => {
        d.openDial();
        d.focusTrigger();
      });
      stage.append(
        el('button', 'Next control after the dial', { type: 'button' }),
      );
    },
    code: "button('Open, then keep pressing Tab', () => { d.openDial(); d.focusTrigger(); });\nstage.append(el('button', 'Next control after the dial', { type: 'button' }));",
  },
);
