import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F12',
  'Multiple image types in one viewer',
  'Vector and raster images share one set.',
  {
    setup: ({ s, doc, log, button }) => {
      const canvas = doc.createElement('canvas');
      canvas.width = 320;
      canvas.height = 200;
      const context = canvas.getContext('2d');
      if (context) {
        context.fillStyle = 'teal';
        context.fillRect(40, 40, 240, 120);
      }
      s.items = [
        s.items[0]!,
        {
          src: context ? canvas.toDataURL('image/png') : s.items[1]!.src,
          alt: 'PNG',
        },
        {
          src: context ? canvas.toDataURL('image/jpeg') : s.items[2]!.src,
          alt: 'JPEG',
        },
      ];
      button('Next type', () => {
        s.next();
        log(s.current?.src.slice(0, 22));
      });
    },
    code: "const canvas = doc.createElement('canvas');\ncanvas.width = 320;\ncanvas.height = 200;\nconst context = canvas.getContext('2d');\nif (context) { context.fillStyle = 'teal'; context.fillRect(40, 40, 240, 120); }\ns.items = [s.items[0]!, { src: context ? canvas.toDataURL('image/png') : s.items[1]!.src, alt: 'PNG' }, { src: context ? canvas.toDataURL('image/jpeg') : s.items[2]!.src, alt: 'JPEG' }];\nbutton('Next type', () => { s.next(); log(s.current?.src.slice(0, 22)); });",
  },
);
