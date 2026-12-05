import {
  attrs,
  card,
  check,
  choice,
  panel,
  paragraph,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F12',
    title: 'Print media hiding',
    description:
      'Automatically hides active spinners and loading overlays under `@media print` (`print-mode="hide"`, the default) so transient loaders never appear frozen in printouts or PDFs.',
    expectedBehavior:
      'In `hide` mode, print preview hides inline spinners and overlay scrims without shifting surrounding report layout; `as-is` keeps them visible.',
    controls: [
      check('simulatePrint', 'Simulate print preview', false),
      choice('printMode', 'Print mode', 'hide', ['hide', 'as-is']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const printPreview = values.simulatePrint === true;
      const mode = String(values.printMode);
      const inlineEl = spinner(doc, [
        ['inline', true],
        ['label', 'Syncing report'],
        ...attrs(values, { printMode: 'print-mode' }),
      ]);
      const overlayEl = spinner(doc, [
        ['overlay', true],
        ['loading', true],
        ['label', 'Refreshing table'],
        ['label-placement', 'end'],
        ...attrs(values, { printMode: 'print-mode' }),
      ]);

      if (printPreview && mode !== 'as-is') {
        inlineEl.style.visibility = 'hidden';
        overlayEl.style.visibility = 'hidden';
      }

      const line = doc.createElement('p');
      line.style.margin = '0';
      line.append(
        doc.createTextNode('Q4 Revenue Summary '),
        inlineEl,
        doc.createTextNode(' (print layout remains stable).'),
      );

      const report = panel(
        doc,
        paragraph(doc, printPreview ? 'Simulated Print Preview' : 'Interactive Screen View'),
        line,
        overlayEl,
      );
      report.style.position = 'relative';
      report.style.minBlockSize = '7rem';
      target.append(card(doc, report));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['print-mode', 'hide'],
      ['label', 'Syncing report'],
    ]),
);
