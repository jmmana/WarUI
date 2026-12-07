import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F08',
    title: 'Disabled and read-only',
    description:
      'Provides distinct visual and semantic states for disabled and read-only fields, with optional reason descriptions.',
    expectedBehavior:
      'Read-only remains focusable and selectable; disabled blocks interaction. Reasons are linked via aria-describedby.',
    controls: [
      choice('state', 'State', 'readonly', ['editable', 'readonly', 'disabled']),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Submitted response'],
        ['value', 'Approved by review board on Friday.'],
      ];
      if (state === 'readonly') {
        attrs.push(['readonly', true]);
        attrs.push(['readonly-reason', 'This message was submitted and can no longer be edited.']);
      } else if (state === 'disabled') {
        attrs.push(['disabled', true]);
        attrs.push(['disabled-reason', 'Editing is disabled while archival is in progress.']);
      }
      target.append(stack(doc, textArea(doc, '', attrs)));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Submitted response'],
      ['value', 'Approved by review board on Friday.'],
      ['readonly', true],
      ['readonly-reason', 'This message was submitted and can no longer be edited.'],
    ]),
);
