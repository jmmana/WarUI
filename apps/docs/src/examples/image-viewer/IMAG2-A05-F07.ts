import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F07',
  'Upload and add images',
  'Add local pictures; they never leave the browser.',
  {
    attributes: [['thumbnails', true]],
    setup: ({ s, stage, log, button, el }) => {
      const input = el('input', '', {
        type: 'file',
        accept: 'image/*',
        multiple: '',
        'aria-label': 'Add pictures',
      }) as HTMLInputElement;
      input.addEventListener('change', () => s.addFiles(input.files ?? []));
      stage.append(input);
      button('Add a sample file', () => {
        s.addFiles([
          new File(
            [
              '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="50"><rect width="80" height="50" fill="orange"/></svg>',
            ],
            'orange.svg',
            { type: 'image/svg+xml' },
          ),
        ]);
        s.go(s.items.length - 1);
        log(`${s.items.length} images`);
      });
    },
    code: "const input = el('input', '', { type: 'file', accept: 'image/*', multiple: '', 'aria-label': 'Add pictures' }) as HTMLInputElement;\ninput.addEventListener('change', () => s.addFiles(input.files ?? []));\nstage.append(input);\nbutton('Add a sample file', () => { s.addFiles([new File(['<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"80\" height=\"50\"><rect width=\"80\" height=\"50\" fill=\"orange\"/></svg>'], 'orange.svg', { type: 'image/svg+xml' })]); s.go(s.items.length - 1); log(`${s.items.length} images`); });",
  },
);
