import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as adapters from '../../../../../packages/components/src/components/button/button-adapters.js';
export default buttonExample(
  {
    featureId: 'BUTT-A12-F21',
    title: 'Adapter conformance dashboard',
    description:
      'The shared conformance cases run against the reference subject and a deliberately broken one.',
    expectedBehavior:
      'Every row passes for the reference adapter; the broken adapter shows failing rows.',
    controls: [check('broken', 'Use a broken adapter', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const subject = values.broken
        ? { activate: () => 1, classes: () => 'war' }
        : adapters.warButtonReferenceSubject();
      const rows = adapters.warButtonRunConformance(subject);
      const table = doc.createElement('table');
      for (const row of rows) {
        const tr = table.insertRow();
        tr.insertCell().textContent = row.check;
        tr.insertCell().textContent = row.pass ? 'pass' : 'FAIL';
      }
      output.textContent = `${rows.filter((r) => r.pass).length}/${rows.length} passing`;
      target.append(table, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') + '\nwarButtonRunConformance(mySubject)',
);
