import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F01',
    title: 'Role and accessible name',
    description:
      'label names the layer, modal gives the content role dialog with aria-modal, and description is linked with aria-describedby.',
    expectedBehavior:
      'A screen reader announces the dialog name and description.',
    controls: [
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: 'Saving your work',
      },
      check('modal', 'Modal', true),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['label', String(v.label)],
        ['description', 'Please wait until it finishes'],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      const card = doc.createElement('div');
      card.textContent = 'Dialog content';
      card.style.cssText =
        'background:var(--war-color-surface);color:var(--war-color-on-surface);padding:1rem';
      demo.backdrop.append(card);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['modal', true],
      ['label', 'Saving your work'],
    ]),
);
