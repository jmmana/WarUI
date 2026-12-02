import {
  buttonGroup,
  buttonGroupExample,
  check,
  choice,
  groupButton,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A01-F11',
    title: 'Sticky and floating groups',
    description:
      'Pins the group to the top or bottom of a scroll container.',
    expectedBehavior:
      'Scrolling the box keeps the group pinned at the chosen edge, with the offset applied.',
    controls: [
      choice('sticky', 'Sticky', 'top', ['none', 'top', 'bottom']),
      check('floating', 'Floating', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.cssText = 'block-size: 12rem; overflow: auto; border: 1px solid var(--war-color-border);';
      const group = groupOf(doc, ['Save', 'Share', 'Print'], [
        ['label', 'Document'],
        ['sticky', String(values.sticky)],
        ['sticky-offset', '8'],
        ...when('floating', values.floating),
      ]);
      const text = doc.createElement('div');
      text.style.blockSize = '40rem';
      text.textContent = 'Scroll this box.';
      box.append(group, text);
      target.append(box);
    },
  },
  (frame) => groupSource(frame, ['Save', 'Share', 'Print'], [['label', 'Document'], ['sticky', 'top'], ['sticky-offset', '8'], ['floating', true]]),
);
