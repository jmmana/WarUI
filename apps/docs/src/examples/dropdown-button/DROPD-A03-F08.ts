import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F08',
  'Portal and stacking',
  'The menu is drawn in the top layer, above clipping and stacking contexts.',
  {
    setup: ({ d, stage, el }) => {
      const clip = el('div', '', {
        style:
          'overflow:hidden;block-size:3rem;border:1px dashed;position:relative;z-index:0',
      });
      stage.append(clip);
      clip.append(d);
      d.zIndex = 2000;
    },
    code: "const clip = el('div', '', { style: 'overflow:hidden;block-size:3rem;border:1px dashed;position:relative;z-index:0' });\nstage.append(clip);\nclip.append(d);\nd.zIndex = 2000;",
  },
);
