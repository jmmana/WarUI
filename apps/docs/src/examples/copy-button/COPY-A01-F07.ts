import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F07',
    title: 'Copy table or list data',
    description:
      'Copies a table as tab-separated text (or CSV) for spreadsheets. Cells containing the delimiter, quotes or line breaks are quoted (TSV uses spaces), and cells that look like formulas get a leading apostrophe.',
    expectedBehavior:
      'Paste into a spreadsheet: the rows and columns are preserved. Switch the delimiter with the delimiter attribute; formula-like cells get a leading apostrophe.',
    controls: [],
    render(target) {
      const table = target.ownerDocument.createElement('table');
      table.id = 'copy-a01-f07-table';
      table.innerHTML =
        '<tr><th>Item</th><th>Qty</th></tr><tr><td>Tea, green</td><td>2</td></tr><tr><td>Mug "XL"</td><td>1</td></tr>';
      target.append(table);
      copyButton(target, 'Copy table', [
        ['format', 'tsv'],
        ['for', '#copy-a01-f07-table'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy table', [
      ['format', 'tsv'],
      ['for', '#orders'],
    ]),
);
