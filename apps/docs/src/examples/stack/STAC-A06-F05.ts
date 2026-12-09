import {
  apply,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A06-F05',
    title: 'Style isolation',
    description:
      'Layout lives in the shadow root, so broad page CSS such as * { display:block } cannot break the stack.',
    expectedBehavior:
      'The stack keeps its row layout although the page rule targets every element.',
    controls: [choice('axis', 'Axis', 'row', ['row', 'column'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const style = doc.createElement('style');
      style.textContent = '.page-rule * { display: block; }';
      target.append(style);
      const element = stack(doc, [['gap', 'lg']], 3);
      apply(element, values, ['axis']);
      const pane = box(doc, 'inline-size:24rem;padding:0.5rem', element);
      pane.className = 'page-rule';
      target.append(pane);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'lg']]),
);
