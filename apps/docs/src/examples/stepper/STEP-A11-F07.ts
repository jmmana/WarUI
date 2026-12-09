import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F07',
  'Deep-Link Guard for Locked Steps',
  'A link to a locked step is refused and the URL corrected.',
  {
    setup: ({ log, button, make }) => {
      let url = 'review';
      const other = make({ linear: '' });
      other.on('error', (event) => log(event.detail.message));
      other.router = {
        read: () => url,
        write: (slug) => {
          url = slug;
          log(`url corrected to ${slug}`);
        },
      };
      button('Where is it?', () => log(other.getState().id));
    },
    code: "let url = 'review';\nconst other = make({ linear: '' });\nother.on('error', (event) => log(event.detail.message));\nother.router = { read: () => url, write: (slug) => { url = slug; log(`url corrected to ${slug}`); } };\nbutton('Where is it?', () => log(other.getState().id));",
  },
);
