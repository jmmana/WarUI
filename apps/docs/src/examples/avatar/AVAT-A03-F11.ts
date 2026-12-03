import {
  PEOPLE,
  avatarGroup,
  avatarsOf,
  check,
  choice,
  groupExample,
  groupWithAvatarsSource,
} from '../../lib/avatar-example.js';

export default groupExample(
  {
    featureId: 'AVAT-A03-F11',
    title: 'Avatar list and stack layouts',
    description:
      'The layout attribute lays avatars out as an overlapping stack, a row, a grid or a vertical list. spacing sets the gap (none, xs, sm, md, lg) and wrap lets a row flow onto several lines. The group is a labelled list for assistive technology in every layout, and spacing uses logical properties so it mirrors in right-to-left layouts. Invalid values fall back to stack and sm.',
    expectedBehavior:
      'Choosing a layout rearranges the same avatars; spacing and wrap change the gaps and line breaks.',
    controls: [
      choice('layout', 'Layout', 'row', ['stack', 'row', 'grid', 'list']),
      choice('spacing', 'Spacing', 'sm', ['none', 'xs', 'sm', 'md', 'lg']),
      check('wrap', 'Wrap', true),
    ],
    render(target, { layout, spacing, wrap }) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [
        ['label', 'Team'],
        ['layout', String(layout)],
        ['spacing', String(spacing)],
        ...(wrap ? ([['wrap', true]] as [string, string | true][]) : []),
      ]);
      group.style.maxInlineSize = '16rem';
      group.append(...avatarsOf(doc, [...PEOPLE, ...PEOPLE]));
      target.append(group);
    },
  },
  (frame) =>
    groupWithAvatarsSource(frame, PEOPLE, [
      ['label', 'Team'],
      ['layout', 'row'],
      ['spacing', 'sm'],
      ['wrap', true],
    ]),
);
