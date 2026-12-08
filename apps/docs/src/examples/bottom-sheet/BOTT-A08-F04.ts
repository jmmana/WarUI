import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F04',
  title:
    'Granular CSS Shadow Parts (::part()) for backdrop, surface, handle & slots',
  expected:
    'The page styles backdrop, panel, handle, header, close button, body and footer through ::part().',
  props: { actions: [{ id: 'ok', label: 'OK', primary: true }] },
  setup: (sheet, k) => {
    sheet.id = 'bott-a08-f04';
    const parts: [string, string][] = [
      ['backdrop', 'background:rgb(67 56 202 / .4)'],
      ['panel', 'border:2px solid #7c3aed'],
      ['handle-pill', 'background:#7c3aed;inline-size:5rem'],
      ['header', 'background:rgb(124 58 237 / .12)'],
      ['close-button', 'border:1px dashed currentColor'],
      ['body', 'font-style:italic'],
      ['footer', 'justify-content:center'],
    ];
    k.stage.append(
      k.el(
        'style',
        {},
        parts
          .map(([part, css]) => `#bott-a08-f04::part(${part}){${css}}`)
          .join(''),
      ),
    );
  },
});
