import {
  check,
  logEvents,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F05',
    title: 'Fine and coarse modifiers',
    description:
      'Slows or speeds movement using Alt (fine), Shift (coarse), or perpendicular precision drag while showing the active step.',
    expectedBehavior:
      'Hold Alt for fine steps, Shift for coarse steps, or drag vertically away from the track for precision mode.',
    controls: [
      {
        name: 'fineStep',
        label: 'Fine step',
        type: 'number',
        default: 0.5,
      },
      {
        name: 'coarseStep',
        label: 'Coarse step',
        type: 'number',
        default: 20,
      },
      check('showStepHint', 'Always show step hint', true),
    ],
    render(target, { fineStep, coarseStep, showStepHint }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Exposure'],
        ['min', '0'],
        ['max', '100'],
        ['step', '5'],
        ['fine-step', String(fineStep)],
        ['coarse-step', String(coarseStep)],
        ['value', '50'],
        ['show-step-hint', Boolean(showStepHint)],
        ['show-value', true],
      ]);
      const hint = readout(
        doc,
        'Alt + Arrows/drag = fine step; Shift + Arrows/drag = coarse step.',
      );
      const box = stack(doc, el, hint);
      logEvents(box, el, ['war-slider-input', 'war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Exposure'],
      ['step', '5'],
      ['fine-step', '0.5'],
      ['coarse-step', '20'],
      ['value', '50'],
      ['show-step-hint', true],
      ['show-value', true],
    ]),
);
