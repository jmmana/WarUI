import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F08',
  title: 'Export to SVG',
  description:
    'exportSvg({ padding, background, inlineStyles, title, description }) returns a standalone SVG with theme colours resolved, unique ids and no selection or editing adornments. Nothing that would load from outside is kept: only data:image pictures.',
  expectedBehavior:
    'The preview shows the exported SVG. Selection handles and group toggles are left out; the file carries title and desc, and opens in any SVG viewer.',
  controls: [
    { name: 'padding', label: 'Padding', type: 'number', default: 24, min: 0, max: 80 },
    { name: 'background', label: 'Background', type: 'select', default: 'surface', options: [
      { value: 'surface', label: 'canvas colour' },
      { value: 'transparent', label: 'transparent' },
      { value: 'white', label: 'white' },
    ] },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    element.setData(
      [
        { id: 'a', text: 'Receive & parse' },
        { id: 'b', text: 'Validate <input>', shape: 'diamond' },
        { id: 'c', text: 'Store', shape: 'ellipse' },
      ],
      [
        { from: 'a', to: 'b', text: 'ok' },
        { from: 'b', to: 'c', text: '' },
      ],
    );
    element.fitToContent();
    element.select(['a']);
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    const preview = doc.createElement('img');
    preview.alt = 'Exported SVG preview';
    let url = '';
    const run = (download: boolean) => {
      const svg = element.exportSvg({
        padding: Number(values.padding ?? 24),
        background: String(values.background ?? 'surface'),
        title: 'Exported diagram',
      });
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      preview.src = url;
      live.textContent = `Exported ${svg.length} characters of SVG.`;
      if (download) {
        const a = doc.createElement('a');
        a.href = url;
        a.download = 'diagram.svg';
        a.click();
      }
    };
    const preview_ = doc.createElement('button');
    preview_.type = 'button';
    preview_.textContent = 'Preview';
    preview_.addEventListener('click', () => run(false));
    const save = doc.createElement('button');
    save.type = 'button';
    save.textContent = 'Export and download';
    save.addEventListener('click', () => run(true));
    target.append(preview_, save, live, preview);
    run(false);
  },
});
