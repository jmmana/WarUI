import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F06',
    title: 'Border, focus and state styling',
    description:
      'Applies token-driven borders, focus rings, and non-color state indicators across normal, error, warning, success, read-only, and disabled states.',
    expectedBehavior:
      'Switching state updates border styling, status icons, and ARIA attributes while keeping focus rings clearly visible.',
    controls: [
      choice('state', 'Field state', 'default', [
        'default',
        'error',
        'warning',
        'success',
        'readonly',
        'disabled',
      ]),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Deployment notes'],
        ['value', 'Release checklist verified.'],
        ['validate-on', 'always'],
      ];
      if (state === 'error') {
        attrs.push(['error', 'Include a rollback plan before submitting.']);
      } else if (state === 'warning') {
        attrs.push(['warn', 'Consider adding test coverage notes.']);
      } else if (state === 'success') {
        attrs.push(['success', 'Ready for review.']);
      } else if (state === 'readonly') {
        attrs.push(['readonly', true]);
        attrs.push(['readonly-reason', 'Locked after approval.']);
      } else if (state === 'disabled') {
        attrs.push(['disabled', true]);
        attrs.push(['disabled-reason', 'Editing is disabled for archived releases.']);
      }
      const el = textArea(doc, '', attrs);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Deployment notes'],
      ['error', 'Include a rollback plan before submitting.'],
      ['validate-on', 'always'],
    ]),
);
