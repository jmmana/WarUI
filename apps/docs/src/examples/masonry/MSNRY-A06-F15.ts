import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F15',
  'Design-tool hand-off and token export',
  'Exports the current token set in formats usable by design tools (Figma variables, Style Dictionary, JSON) so that design and engineering stay synchronised.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Export as CSS', () => log(s.exportMasonryTokens('css')));
      button('Export as JSON', () => log(s.exportMasonryTokens('json')));
    },
    code: "await s.updateComplete;\nbutton('Export as CSS', () => log(s.exportMasonryTokens('css')));\nbutton('Export as JSON', () => log(s.exportMasonryTokens('json')));",
  },
);
