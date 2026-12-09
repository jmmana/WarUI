import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A09-F10',
  'Locale-aware sorting and labels',
  'Suggestions sort by locale rules and long labels shorten safely.',
  {
    attributes: [
      ['label', 'Type "a"'],
      ['sort-suggestions', true],
      ['abbreviate-at', '18'],
      ['lang', 'sv'],
      [
        'suggestions',
        'Örjan Andersson; Zara Andersson; Åsa Andersson; Anna Andersson-Lindqvist Bergström',
      ],
    ],
    actions: [
      [
        'Swedish order',
        (box) => {
          box.lang = 'sv';
        },
      ],
      [
        'German order',
        (box) => {
          box.lang = 'de';
        },
      ],
    ],
    readout: (box) =>
      `${box.lang}: ${box.getState().options.join(', ') || 'type to see the order'}`,
  },
);
