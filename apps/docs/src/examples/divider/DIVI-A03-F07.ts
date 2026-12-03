import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F07',
    title: 'Responsive divider orientation',
    description:
      'Switches between vertical and horizontal by breakpoint, from a data rule.',
    expectedBehavior:
      'Narrow viewports show a vertical line; at the chosen breakpoint and wider it turns horizontal.',
    controls: [choice('breakpoint', 'Breakpoint', 'md', ['sm', 'md', 'lg', 'xl'])],
    render(target, { breakpoint }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['responsive', `vertical ${String(breakpoint)}:horizontal`],
      ]);
      target.append(stage(doc, 'row', text(doc, 'One'), el, text(doc, 'Two')));
    },
  },
  (frame) =>
    dividerSource(frame, '', [['responsive', 'vertical md:horizontal']]),
);
