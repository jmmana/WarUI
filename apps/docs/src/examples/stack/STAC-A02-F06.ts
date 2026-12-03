import {
  apply,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F06',
    title: 'Baseline alignment for mixed typography',
    description:
      'align baseline sits a heading, a caption and a button on the same text baseline.',
    expectedBehavior:
      'Text baselines line up when align is baseline; center aligns box centers instead.',
    controls: [choice('align', 'Align', 'baseline', ['baseline', 'center'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'md'],
        ],
        0,
      );
      const heading = doc.createElement('span');
      heading.style.fontSize = '20px';
      heading.textContent = 'Section';
      const caption = doc.createElement('span');
      caption.style.fontSize = '13px';
      caption.textContent = '12 items';
      const button = doc.createElement('button');
      button.textContent = 'Add';
      element.append(heading, caption, button);
      apply(element, values, ['align']);
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['align', 'baseline'],
    ]),
);
