import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F07',
  'Data binding in tables and grids',
  'In a table cell the field is compact: Enter or leaving commits, Escape restores the previous value.',
  {
    fields: [
      [
        ['label', 'Row 1 code'],
        ['label-placement', 'hidden'],
        ['density', 'compact'],
        ['mask', 'aa-99'],
        ['default-value', 'ab-12'],
        ['escape-reverts', true],
      ],
    ],
    setup: ([f], target) => {
      const doc = f!.ownerDocument;
      const table = doc.createElement('table');
      const cell = table.insertRow().insertCell();
      table.rows[0]!.insertCell(0).textContent = 'Widget';
      cell.append(f!);
      target.prepend(table);
    },
    readout: state,
    check: {
      run: async ([f], lib) => {
        f!.focus();
        lib.warMaskedInputTestUtils.type(f!, '3');
        f!.select();
        lib.warMaskedInputTestUtils.type(f!, 'zz');
        lib.warMaskedInputTestUtils.press(f!, 'Escape');
        return f!.value;
      },
      expect: 'ab-12',
    },
  },
);
