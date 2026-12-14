import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const chain = ['Receive', 'Validate', 'Enrich', 'Route', 'Approve', 'Reject', 'Notify', 'Archive', 'Audit', 'Retry', 'Close', 'Done'];
export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F01',
  title: 'Save diagram to JSON',
  description: 'saveToJSON({ includeViewport, pretty }) returns a versioned JSON document of the diagram.',
  expectedBehavior:
    'Save fills the panel with JSON holding version, model nodes and connectors and, when enabled, the viewport. Pretty only changes indentation.',
  controls: [
    { name: 'includeViewport', label: 'Include viewport', type: 'checkbox', default: true },
    { name: 'pretty', label: 'Pretty print', type: 'checkbox', default: true },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    element.setData(
      chain.map((text, i) => ({ id: `n${i}`, text, shape: i % 4 === 3 ? 'ellipse' : 'rect' })),
      chain.slice(1).map((text, i) => ({ from: `n${i}`, to: `n${i + 1}`, text: i % 3 === 0 ? 'next' : '' })),
    );
    element.fitToContent();
    const save = doc.createElement('button');
    save.type = 'button';
    save.textContent = 'Save';
    const copy = doc.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy JSON';
    const out = doc.createElement('textarea');
    out.readOnly = true;
    out.rows = 8;
    out.setAttribute('aria-label', 'Saved JSON');
    out.style.cssText = 'width:100%;font:12px monospace';
    save.addEventListener('click', () => {
      out.value = element.saveToJSON({
        includeViewport: values.includeViewport !== false,
        pretty: values.pretty === true,
      });
    });
    copy.addEventListener('click', () => {
      void doc.defaultView?.navigator.clipboard?.writeText(out.value);
    });
    target.append(save, copy, out);
  },
});
