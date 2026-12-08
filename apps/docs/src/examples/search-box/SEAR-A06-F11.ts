import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A06-F11',
  'Image and visual search hook',
  'Choose or drop a picture; the host receives it and the library sends nothing.',
  {
    attributes: [
      ['label', 'Search by photo'],
      ['image-search', true],
    ],
    readout: (box) => {
      const last = box.eventLog
        .filter((entry) => entry.type === 'war-image')
        .pop();
      const file = (last?.detail as { file: File | null } | undefined)?.file;
      return file
        ? `host received ${file.name} (${file.size} bytes)`
        : 'No picture attached.';
    },
  },
);
