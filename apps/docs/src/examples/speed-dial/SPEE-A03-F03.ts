import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F03',
  'Corner / container placement presets (placement="bottom-end" | "bottom-start" | "top-end" | "top-start")',
  'placement puts the dial in a corner of its container.',
  {
    setup: ({ d, stage, button, el }) => {
      const box = el('div', '', {
        style:
          'position:relative;inline-size:20rem;block-size:16rem;border:1px dashed',
      });
      stage.append(box);
      box.append(d);
      d.mode = 'anchored';
      for (const placement of [
        'bottom-end',
        'bottom-start',
        'top-end',
        'top-start',
      ] as const)
        button(placement, () => {
          d.dialPlacement = placement;
          d.dialDirection = placement.startsWith('top') ? 'down' : 'up';
        });
    },
    code: "const box = el('div', '', { style: 'position:relative;inline-size:20rem;block-size:16rem;border:1px dashed' });\nstage.append(box);\nbox.append(d);\nd.mode = 'anchored';\nfor (const placement of ['bottom-end', 'bottom-start', 'top-end', 'top-start'] as const)\n  button(placement, () => { d.dialPlacement = placement; d.dialDirection = placement.startsWith('top') ? 'down' : 'up'; });",
  },
);
