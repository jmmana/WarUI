import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F02',
    title: 'Comment box with preview',
    description:
      'Offers accessible Write and Preview tabs for markdown comments, preserving text and caret position while safely sanitizing rendered output.',
    expectedBehavior:
      'Switching to Preview safely renders markdown (or host renderer output) without executing scripts; switching back keeps text and caret.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'comment'],
        ['label', 'Comment'],
        ['value', 'Looks **great**! See [release notes](https://example.com).'],
      ]);
      const status = readout(doc, 'Switch between Write and Preview tabs.');
      el.addEventListener('war-text-area-preview-change', (e) => {
        const d = (e as CustomEvent<{ mode: string }>).detail;
        status.textContent = `Active tab: ${d.mode}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'comment'],
      ['label', 'Comment'],
      ['value', 'Looks **great**!'],
    ]),
);
