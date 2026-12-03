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
    featureId: 'DIVI-A03-F11',
    title: 'Breakpoint-aware visibility',
    description: 'Hides the divider below a breakpoint, from a data rule.',
    expectedBehavior:
      'The line disappears when the viewport is narrower than the chosen breakpoint and returns when it grows.',
    controls: [choice('below', 'Hide below', 'md', ['sm', 'md', 'lg', 'xl'])],
    render(target, { below }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['hide-below', String(below)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['hide-below', 'md']]),
);
