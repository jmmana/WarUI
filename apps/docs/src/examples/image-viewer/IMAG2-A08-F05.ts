import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F05',
  'Exposed parts',
  'Parts can be styled from the page.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          'war-image-viewer::part(stage) { outline: 3px dashed #be123c }',
        ),
      );
      button('List parts', async () => {
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('[part]')]
            .map((node) => node.getAttribute('part'))
            .join(', '),
        );
      });
    },
    code: "stage.append(el('style', 'war-image-viewer::part(stage) { outline: 3px dashed #be123c }'));\nbutton('List parts', async () => { await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('[part]')].map((node) => node.getAttribute('part')).join(', ')); });",
  },
);
