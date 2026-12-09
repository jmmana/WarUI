import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F10',
  'Data-driven configuration',
  'Configure everything from one object.',
  {
    setup: ({ s, button }) => {
      const config = JSON.parse(
        '{"mode":"side","beforeLabel":"Old","afterLabel":"New","showValue":true}',
      ) as Record<string, unknown>;
      button('Apply config', () => Object.assign(s, config));
    },
    code: 'const config = JSON.parse(\'{"mode":"side","beforeLabel":"Old","afterLabel":"New","showValue":true}\') as Record<string, unknown>;\nbutton(\'Apply config\', () => Object.assign(s, config));',
  },
);
