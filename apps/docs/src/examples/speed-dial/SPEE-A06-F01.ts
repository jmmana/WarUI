import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F01',
  'Semantic --war-spee-* CSS custom property token system',
  '--war-speed-dial tokens restyle trigger and actions.',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.tokens{--war-speed-dial-trigger-bg:var(--war-color-success);--war-speed-dial-trigger-fg:var(--war-color-on-success);--war-speed-dial-action-bg:var(--war-color-success-container)}',
        ),
      );
      button('Toggle tokens', () => {
        d.classList.toggle('tokens');
        d.openDial();
      });
    },
    code: "stage.append(el('style', '.tokens{--war-speed-dial-trigger-bg:var(--war-color-success);--war-speed-dial-trigger-fg:var(--war-color-on-success);--war-speed-dial-action-bg:var(--war-color-success-container)}'));\nbutton('Toggle tokens', () => { d.classList.toggle('tokens'); d.openDial(); });",
  },
);
