import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F10',
  '200% text zoom & 320px narrow viewport safety',
  'Large text and a 320 pixel column do not overflow.',
  {
    setup: ({ d, stage, log, button, el }) => {
      const column = el('div', '', {
        style: 'inline-size:320px;font-size:200%;border:1px dashed',
      });
      stage.append(column);
      column.append(d);
      d.label = 'Save this very long draft title';
      button('Check overflow', () =>
        log(`content ${column.scrollWidth}px in ${column.clientWidth}px`),
      );
    },
    code: "const column = el('div', '', { style: 'inline-size:320px;font-size:200%;border:1px dashed' });\nstage.append(column);\ncolumn.append(d);\nd.label = 'Save this very long draft title';\nbutton('Check overflow', () => log(`content ${column.scrollWidth}px in ${column.clientWidth}px`));",
  },
);
