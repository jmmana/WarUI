import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F02',
    title: 'Scroll to a custom target',
    description: 'Scroll to a section instead of the top, keeping an offset.',
    expectedBehavior:
      'The button scrolls to the highlighted section, stopping the chosen number of pixels above it.',
    controls: [
      choice('where', 'Target', 'section', ['top', 'section']),
      {
        name: 'offset',
        label: 'Offset (px)',
        type: 'number',
        default: 16,
        min: 0,
        max: 100,
      },
    ],
    render(target, { where, offset }) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['offset-px', String(offset)],
      ]);
      const section = target.ownerDocument.createElement('h3');
      section.id = 'war-back-to-top-demo-target';
      section.textContent = 'Section to return to';
      panel.insertBefore(section, panel.children[6] ?? null);
      if (where === 'section')
        button.setAttribute('target', '#war-back-to-top-demo-target');
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['target', '#intro'],
      ['offset-px', '16'],
    ]),
);
