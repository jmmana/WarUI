import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F02',
    title: 'Copy from another element',
    description:
      'Copies the text of the element matched by the for selector (or an element reference). Content is read at click time.',
    expectedBehavior:
      'Edit the paragraph, then copy: the new text is copied. A selector that matches nothing reports missing-target.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const source = doc.createElement('p');
      source.id = 'copy-a01-f02-source';
      source.contentEditable = 'true';
      source.textContent = 'Edit this text, then press copy.';
      target.append(source);
      copyButton(target, 'Copy paragraph', [['for', '#copy-a01-f02-source']]);
    },
  },
  (frame) =>
    '<p id="source">Edit this text, then press copy.</p>\n' +
    copyButtonSource(frame, 'Copy paragraph', [['for', '#source']]),
);
