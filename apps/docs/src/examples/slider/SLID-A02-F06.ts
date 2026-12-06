import {
  check,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const MARKS = [
  { value: 0, label: 'Min' },
  { value: 25, label: 'Quarter' },
  { value: 50, label: 'Center' },
  { value: 75, label: 'Three quarters' },
  { value: 100, label: 'Max' },
];

export default sliderExample(
  {
    featureId: 'SLID-A02-F06',
    title: 'Snap to marks and magnet',
    description:
      'Pulls pointer drags gently onto important marks within magnetRadius while leaving keyboard stepping unaffected.',
    expectedBehavior:
      'Dragging near a mark snaps to it; pressing Arrow keys steps cleanly off any mark without being trapped.',
    controls: [
      check('magnet', 'Magnet enabled', true),
      {
        name: 'magnetRadius',
        label: 'Magnet radius',
        type: 'number',
        default: 6,
      },
    ],
    render(target, { magnet, magnetRadius }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Balance'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['magnet', Boolean(magnet)],
        ['magnet-radius', String(magnetRadius)],
        ['show-value', true],
      ]) as HTMLElement & {
        marks: readonly { value: number; label: string }[];
      };
      el.marks = MARKS;
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Balance'],
      ['value', '50'],
      ['magnet', true],
      ['magnet-radius', '6'],
      ['show-value', true],
    ]),
);
