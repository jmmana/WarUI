import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F04',
  'Granular CSS Shadow Parts (::part()) for external styling',
  'Trigger, icon, actions and labels are exposed as ::part().',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.parts::part(base){border-radius:6px}.parts::part(action-label){text-transform:uppercase}.parts::part(action){border-width:3px}',
        ),
      );
      button('Toggle part styles', () => {
        d.classList.toggle('parts');
        d.openDial();
      });
    },
    code: "stage.append(el('style', '.parts::part(base){border-radius:6px}.parts::part(action-label){text-transform:uppercase}.parts::part(action){border-width:3px}'));\nbutton('Toggle part styles', () => { d.classList.toggle('parts'); d.openDial(); });",
  },
);
