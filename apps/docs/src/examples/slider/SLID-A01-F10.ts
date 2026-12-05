import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F10',
    title: 'Relative and percentage values',
    description:
      'Formats the display as a raw value, percentage of the range, or delta relative to a base without mutating the model.',
    expectedBehavior:
      'Switching display-as changes the readout format while the underlying model value stays unchanged.',
    controls: [
      choice('displayAs', 'Display mode', 'percentage', [
        'value',
        'percentage',
        'relative',
      ]),
    ],
    render(target, { displayAs }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Target progress'],
        ['min', '0'],
        ['max', '200'],
        ['value', '120'],
        ['relative-base', '100'],
        ['display-as', String(displayAs)],
        ['show-value', true],
      ]);
      const modelNote = readout(doc, 'Model value: 120');
      el.addEventListener('war-slider-input', (event) => {
        const detail = (event as CustomEvent<{ rawValue: number }>).detail;
        modelNote.textContent = `Model value: ${detail.rawValue}`;
      });
      target.append(stack(doc, el, modelNote));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Target progress'],
      ['min', '0'],
      ['max', '200'],
      ['value', '120'],
      ['relative-base', '100'],
      ['display-as', 'percentage'],
      ['show-value', true],
    ]),
);
