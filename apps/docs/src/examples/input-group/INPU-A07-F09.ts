import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F09',
  'High contrast and forced colours',
  'Borders, focus and pressed states use system colours under forced colours.',
  {
    attributes: [
      ['label', 'States'],
      ['status-icon', true],
    ],
    setup: ({ g, stage, button, el }) => {
      g.toggles = [
        { id: 'on', label: 'On', pressed: true },
        { id: 'off', label: 'Off' },
      ];
      button('Error state', () => {
        g.status = 'error';
        g.message = 'Error is also written in text';
      });
      stage.append(
        el(
          'p',
          'Turn on Windows High Contrast, or emulate forced-colors in developer tools.',
        ),
      );
    },
    code: "g.toggles = [{ id: 'on', label: 'On', pressed: true }, { id: 'off', label: 'Off' }];\nbutton('Error state', () => { g.status = 'error'; g.message = 'Error is also written in text'; });\nstage.append(el('p', 'Turn on Windows High Contrast, or emulate forced-colors in developer tools.'));",
  },
);
