import {
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F06',
    title: 'Badge on tabs and menu items',
    description:
      'The inline attribute lays the badge out at the end of a tab or menu label in the flow, with a token gap. It is not anchored, follows the writing direction and shrinks before the label does, so long labels are truncated instead of pushing it out.',
    expectedBehavior:
      'With inline on, the badge follows the label of the narrow tab and the label is truncated; with it off the badge is anchored to the corner of the tab.',
    controls: [check('inline', 'Inline', true)],
    render(target, { inline }) {
      const doc = target.ownerDocument;
      const tab = doc.createElement('div');
      tab.setAttribute('role', 'presentation');
      tab.style.position = 'relative';
      tab.style.display = 'flex';
      tab.style.alignItems = 'center';
      tab.style.inlineSize = '10rem';
      tab.style.padding = 'var(--war-space-sm)';
      tab.style.border = 'var(--war-border-width) solid var(--war-color-border)';
      const label = doc.createElement('span');
      label.textContent = 'A very long tab label';
      label.style.overflow = 'hidden';
      label.style.textOverflow = 'ellipsis';
      label.style.whiteSpace = 'nowrap';
      tab.append(
        label,
        badge(doc, '', [
          ['text', '24'],
          ['variant', 'primary'],
          ['label', '24 items'],
          ['placement', 'top-end'],
          ...(inline ? ([['inline', true]] as [string, true][]) : []),
        ]),
      );
      target.append(row(doc, tab));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '24'],
      ['variant', 'primary'],
      ['label', '24 items'],
      ['inline', true],
    ]),
);
