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
    featureId: 'SLID-A02-F03',
    title: 'Keyboard control',
    description:
      'Moves with Arrow keys, PageUp/PageDown, Home, End, and optional custom keymap bindings with a single tab stop.',
    expectedBehavior:
      'Focus the thumb and press Arrows, PageUp/PageDown, Home/End, or J/K when custom keys are enabled.',
    controls: [
      check('customKeys', 'Enable J/K keymap', false),
      check('rtl', 'RTL direction', false),
    ],
    render(target, { customKeys, rtl }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Gain'],
        ['min', '0'],
        ['max', '100'],
        ['step', '2'],
        ['coarse-step', '20'],
        ['value', '50'],
        ['show-value', true],
      ]) as HTMLElement & { keymap: Record<string, string> | null };
      if (rtl) el.setAttribute('dir', 'rtl');
      el.keymap = customKeys ? { j: 'decrement', k: 'increment' } : null;
      const hint = readout(
        doc,
        customKeys
          ? 'Keys: Arrows, PageUp/Down, Home/End, J (-), K (+)'
          : 'Keys: Arrows, PageUp/Down, Home/End',
      );
      const box = stack(doc, el, hint);
      logEvents(box, el, ['war-slider-input', 'war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Gain'],
      ['step', '2'],
      ['coarse-step', '20'],
      ['value', '50'],
      ['show-value', true],
    ]),
);
