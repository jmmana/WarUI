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
    featureId: 'BACKD-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() summarises what changed since the last request, such as shown and closed, and fires war-change-summary.',
    expectedBehavior: 'Show and hide the layer, then ask what changed.',
    controls: [check('label', 'Named layer', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ...(v.label ? ([['label', 'Upload']] as const) : []),
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      const ask = doc.createElement('button');
      ask.textContent = 'What changed?';
      ask.style.cssText = 'position:relative;z-index:2000';
      ask.addEventListener('click', () => {
        demo.status.textContent = layer.describeChanges();
      });
      demo.stage.append(ask);
    },
  },
  (frame) => backdropSource(frame, '', [['label', 'Upload']]),
);
