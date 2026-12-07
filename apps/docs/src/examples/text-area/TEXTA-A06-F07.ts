import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F07',
    title: 'Notes with auto-title',
    description:
      'Derives a clean note title from the first non-empty line and a summary from the remainder, keeping them synced as you type.',
    expectedBehavior:
      'Editing the first line or body updates the derived note title and summary live.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'note'],
        ['label', 'Quick note'],
        ['value', '# Q4 Architecture Sync\nReviewed storage adapters and form participation.\nNext: publish release candidate.'],
      ]);
      const status = readout(doc, 'Derived title updates from the first non-empty line.');
      el.addEventListener('war-text-area-note-change', (e) => {
        const d = (e as CustomEvent<{ title: string; summary: string }>).detail;
        status.textContent = `Title: "${d.title}" · Summary: "${d.summary}"`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'note'],
      ['label', 'Quick note'],
    ]),
);
