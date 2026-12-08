import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F02',
  'Cover image and media',
  'A step shows a cover image or video with a text alternative, loaded lazily.',
  {
    setup: ({ s, button, show }) => {
      s.steps = [
        {
          title: 'Image',
          image:
            'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22260%22 height=%2280%22%3E%3Ccircle cx=%22130%22 cy=%2240%22 r=%2230%22/%3E%3C/svg%3E',
          alt: 'A circle',
        },
        {
          title: 'Video',
          video: './intro.webm',
          alt: 'Introduction video (sample path, loads only on play)',
        },
      ];
      show();
      button('Next', () => s.next());
    },
    code: "s.steps = [{ title: 'Image', image: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22260%22 height=%2280%22%3E%3Ccircle cx=%22130%22 cy=%2240%22 r=%2230%22/%3E%3C/svg%3E', alt: 'A circle' }, { title: 'Video', video: './intro.webm', alt: 'Introduction video (sample path, loads only on play)' }];\nshow();\nbutton('Next', () => s.next());",
  },
);
