import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F05',
    title: 'Focus handoff to content',
    description:
      'focus-content moves focus to the first focusable element in the content (or focus-target) and returns it when the layer hides.',
    expectedBehavior:
      'Focus lands in the input and returns to the toggle button.',
    controls: [
      {
        name: 'focus-target',
        label: 'Focus target',
        type: 'text',
        default: '',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['focus-content', true],
        ...(v['focus-target']
          ? ([['focus-target', String(v['focus-target'])]] as const)
          : []),
      ]);
      const first = doc.createElement('button');
      first.textContent = 'First';
      const input = doc.createElement('input');
      input.id = 'name';
      input.setAttribute('aria-label', 'Name');
      demo.backdrop.append(first, input);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['focus-content', true],
      ['focus-target', '#name'],
    ]),
);
