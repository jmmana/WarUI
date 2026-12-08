import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F12',
  'Right-to-left placement presets (placement="bottom-start" / "bottom-end")',
  'Start and end placements swap sides in right-to-left containers.',
  {
    setup: ({ d, stage, button, el }) => {
      const box = el('div', '', {
        dir: 'rtl',
        style:
          'position:relative;inline-size:20rem;block-size:14rem;border:1px dashed',
      });
      stage.append(box);
      box.append(d);
      d.mode = 'anchored';
      d.dialPlacement = 'bottom-start';
      button('Toggle dir', () => {
        box.dir = box.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "const box = el('div', '', { dir: 'rtl', style: 'position:relative;inline-size:20rem;block-size:14rem;border:1px dashed' });\nstage.append(box);\nbox.append(d);\nd.mode = 'anchored';\nd.dialPlacement = 'bottom-start';\nbutton('Toggle dir', () => { box.dir = box.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
