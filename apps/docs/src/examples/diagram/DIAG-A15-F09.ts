import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F09',
  title: 'Export to PNG with scale and DPI',
  description:
    'exportPng({ scale, dpi, background, maxPixels }) rasterizes the diagram, records the dpi in the pHYs chunk and refuses outputs over maxPixels.',
  expectedBehavior:
    'The readout shows the output size for the chosen scale. Export downloads the PNG; a scale that would exceed maxPixels is blocked with a message suggesting a lower scale.',
  controls: [
    { name: 'scale', label: 'Scale', type: 'number', default: 2, min: 0.5, max: 4 },
    { name: 'dpi', label: 'DPI', type: 'select', default: '150', options: [
      { value: '72', label: '72' }, { value: '150', label: '150' }, { value: '300', label: '300' },
    ] },
    { name: 'transparent', label: 'Transparent background', type: 'checkbox', default: false },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    element.setData(
      ['Source', 'Clean', 'Join', 'Publish'].map((text, i) => ({ id: `n${i}`, text })),
      [0, 1, 2].map((i) => ({ from: `n${i}`, to: `n${i + 1}`, text: '' })),
    );
    element.fitToContent();
    const scale = Number(values.scale ?? 2);
    const dpi = Number(values.dpi ?? 150);
    const bounds = element.getContentBounds();
    const readout = doc.createElement('output');
    readout.setAttribute('aria-live', 'polite');
    const width = Math.ceil(((bounds?.width ?? 0) + 48) * scale);
    const height = Math.ceil(((bounds?.height ?? 0) + 48) * scale);
    readout.textContent = `Output ${width} x ${height} px at ${dpi} dpi`;
    const message = doc.createElement('p');
    message.setAttribute('role', 'status');
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Export PNG';
    button.addEventListener('click', () => {
      element
        .exportPng({
          scale,
          dpi,
          background: values.transparent === true ? 'transparent' : 'surface',
          maxPixels: 4_000_000,
        })
        .then(
          (blob) => {
            message.textContent = `Exported ${blob.size} bytes.`;
            const a = doc.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'diagram.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          },
          (error: unknown) => {
            message.textContent = error instanceof Error ? error.message : 'Export failed.';
          },
        );
    });
    target.append(readout, button, message);
  },
});
