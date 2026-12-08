import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F09',
  'Resize and container responsiveness',
  'full-width follows the container as it is resized.',
  {
    setup: ({ d, stage, el }) => {
      const panel = el('div', '', {
        style:
          'resize:horizontal;overflow:auto;inline-size:18rem;min-inline-size:8rem;border:1px dashed;padding:.5rem',
      });
      stage.append(panel);
      panel.append(d);
      d.fullWidth = true;
      d.matchWidth = true;
      d.label = 'Drag the corner of the box to resize this control';
    },
    code: "const panel = el('div', '', { style: 'resize:horizontal;overflow:auto;inline-size:18rem;min-inline-size:8rem;border:1px dashed;padding:.5rem' });\nstage.append(panel);\npanel.append(d);\nd.fullWidth = true;\nd.matchWidth = true;\nd.label = 'Drag the corner of the box to resize this control';",
  },
);
