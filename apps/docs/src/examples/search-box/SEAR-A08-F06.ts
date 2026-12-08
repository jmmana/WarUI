import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A08-F06',
  'State attributes for styling',
  'State is reflected as attributes and :state().',
  {
    attributes: [
      ['label', 'Focus and type'],
      ['suggestions', 'Apple; Banana'],
    ],
    css: 'war-search-box[data-focused] { outline: 2px dashed currentColor; outline-offset: 4px; } war-search-box[data-state="empty"] { outline-style: dotted; }',
    readout: (box) =>
      [...box.attributes]
        .map((a) => a.name)
        .filter((name) => name.startsWith('data-'))
        .join(' ') + ` · data-state=${box.dataset.state}`,
  },
);
