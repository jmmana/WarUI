import type { WarButton } from '@warlockcode/warui';
import { button, buttonExample, buttonSource, choice } from '../../lib/button-example.js';
import matrix from './verification/a11y-matrix.json';

export default buttonExample({
  featureId: 'BUTT-A08-F21', title: 'Screen-reader verification matrix',
  description: 'Open Apache-2.0 scenario data. Actual AT runs are pending; expected wording is a test expectation, not observed output.',
  expectedBehavior: 'Filtering shows matching scenarios. Replay configures the button and exposes the reproducible script and evidence fields.',
  controls: [choice('reader', 'Screen reader', 'NVDA', [...new Set(matrix.rows.map((row) => row.target))]), choice('pattern', 'Pattern', 'button', [...new Set(matrix.rows.map((row) => row.pattern))]), choice('status', 'Status', 'all', ['all', 'pending', 'pass', 'fail', 'known-issue'])],
  render(target, values) {
    const doc = target.ownerDocument;
    const rows = matrix.rows.filter((entry) => entry.target === values.reader && entry.pattern === values.pattern && (values.status === 'all' || entry.status === values.status));
    if (!rows.length) {
      const empty = doc.createElement('p'); empty.textContent = 'No scenarios match the current filters.';
      target.append(button(doc, 'Save'), empty);
    }
    for (const row of rows) {
      const heading = doc.createElement('h3'); heading.textContent = row.scenarioId;
      const preview = button(doc, row.pattern === 'toggle' ? 'Bold' : row.pattern === 'menu-button' ? 'Export' : row.pattern === 'result' ? 'Saved' : 'Save') as unknown as WarButton;
      if (row.pattern === 'icon-only') { preview.iconOnly = true; preview.label = 'Settings'; preview.textContent = '⚙'; }
      if (row.pattern === 'toggle') preview.pressed = false;
      if (row.pattern === 'loading') preview.loading = true;
      if (row.pattern === 'menu-button') { preview.hasPopup = 'menu'; preview.expanded = false; }
      if (row.pattern === 'toolbar') { const toolbar = doc.createElement('div'); toolbar.setAttribute('role', 'toolbar'); toolbar.setAttribute('aria-label', 'Actions'); toolbar.append(preview); target.append(toolbar); } else target.append(preview);
      const script = doc.createElement('ol'); for (const step of row.steps) { const li = doc.createElement('li'); li.textContent = step; script.append(li); }
      const evidence = doc.createElement('pre'); evidence.textContent = JSON.stringify(row, null, 2);
      target.append(heading, script, evidence);
    }
  },
}, (frame) => buttonSource(frame, 'Save'));
