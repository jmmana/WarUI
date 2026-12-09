import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F05',
  'Comments and discussion',
  'Comments stay with each image and are reported to the host.',
  {
    attributes: [['editable', true]],
    setup: ({ s, button }) => {
      button('Add a comment', () =>
        s.mark({
          comments: [
            ...(s.marks[s.current!.src]?.comments ?? []),
            'Lovely light',
          ],
        }),
      );
    },
    code: "button('Add a comment', () => s.mark({ comments: [...(s.marks[s.current!.src]?.comments ?? []), 'Lovely light'] }));",
  },
);
