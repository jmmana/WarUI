import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F11',
  'Rights, protection and privacy',
  'protect blocks the menu, download, print and share. It deters; it cannot stop screenshots.',
  {
    attributes: [
      ['protect', true],
      ['tools', 'previous next download print share'],
      ['watermark', 'Preview only'],
    ],
    setup: ({ s, log, button }) => {
      button('Try download', () => {
        s.download();
        log(
          s.getEventLog().some((e) => e.type === 'war-action')
            ? 'ran'
            : 'blocked',
        );
      });
    },
    code: "button('Try download', () => { s.download(); log(s.getEventLog().some((e) => e.type === 'war-action') ? 'ran' : 'blocked'); });",
  },
);
