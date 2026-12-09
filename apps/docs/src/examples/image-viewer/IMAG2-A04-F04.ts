import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F04',
  'Download original and variants',
  'Download the original or a variant you name; the action can be vetoed.',
  {
    attributes: [['tools', 'previous next download']],
    setup: ({ s, log, button }) => {
      button('Original', () => s.download());
      button('Variant', () => s.download(s.items[1]!.src));
      button('Veto', () => {
        s.addEventListener('war-action', (event) => event.preventDefault(), {
          once: true,
        });
        s.download();
        log('download stopped');
      });
    },
    code: "button('Original', () => s.download());\nbutton('Variant', () => s.download(s.items[1]!.src));\nbutton('Veto', () => { s.addEventListener('war-action', (event) => event.preventDefault(), { once: true }); s.download(); log('download stopped'); });",
  },
);
