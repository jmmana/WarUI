import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F10',
    title: 'Import and export text',
    description:
      'Imports and exports local text files entirely in the browser with selectable character encoding, line endings, and large-file warnings.',
    expectedBehavior:
      'Use Import or Export in the toolbar to load or download text with the chosen encoding and line-ending format.',
    controls: [
      choice('encoding', 'Default encoding', 'utf-8', [
        'utf-8',
        'utf-16le',
        'iso-8859-1',
      ]),
    ],
    render(target, { encoding }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Local notes'],
        ['name', 'local-notes'],
        ['import-export', true],
        ['default-encoding', String(encoding)],
        ['value', 'Line 1\nLine 2\nReady to export.'],
      ]);
      const status = readout(doc, `Active encoding: ${String(encoding)}`);
      el.addEventListener('war-text-area-import', (e) => {
        const d = (e as CustomEvent<{ fileName: string; warning?: string }>).detail;
        status.textContent = d.warning ?? `Imported ${d.fileName}`;
      });
      el.addEventListener('war-text-area-export', (e) => {
        const d = (e as CustomEvent<{ fileName: string; encoding: string }>).detail;
        status.textContent = `Exported ${d.fileName} (${d.encoding})`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Local notes'],
      ['import-export', true],
      ['default-encoding', 'utf-8'],
    ]),
);
