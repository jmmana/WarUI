import { diagramParseRichText, diagramRichTextToPlain } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F12',
  title: 'Rich-text labels',
  description: 'diagramParseRichText() reads a safe subset of markup into runs; scripts and unsafe links are dropped.',
  expectedBehavior: 'Edit the markup; the runs and plain text update.',
  controls: [{ name: 'html', label: 'Label markup', type: 'text', default: 'Pay <b>now</b> <i>or</i> <a href="https://example.com">later</a><script>x()</script>' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const runs = diagramParseRichText(String(values.html));
    out.textContent = `${runs.length} runs; plain "${diagramRichTextToPlain(runs)}"; marks ${runs.map((r) => r.marks.join('+') || '-').join(' ')}`;
  },
});
