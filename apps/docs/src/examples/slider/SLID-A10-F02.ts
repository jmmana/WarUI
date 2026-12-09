import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  check,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F02',
    title: 'React integration',
    description:
      'Provides a typed React wrapper with forwardRef, controlled and uncontrolled modes, strict/concurrent rendering safety, and camelCase event callbacks.',
    expectedBehavior:
      'In controlled mode, React state owns the value; in uncontrolled mode, the element manages its own value.',
    controls: [check('controlledMode', 'Controlled mode', true)],
    render(target, { controlledMode }) {
      const doc = target.ownerDocument;
      let reactState = 35;
      const isControlled = Boolean(controlledMode);
      const el = slider(doc, '', [
        ['label', 'Dashboard threshold'],
        ['min', '0'],
        ['max', '100'],
        ['value', String(reactState)],
        ['show-value', true],
      ]) as WarSlider;
      el.controlled = isControlled;

      const out = readout(
        doc,
        `React mode: ${isControlled ? 'controlled' : 'uncontrolled'} · state=${reactState}`,
      );
      el.addEventListener('war-slider-change', (e) => {
        const next = (e as CustomEvent<{ rawValue: number }>).detail.rawValue;
        reactState = next;
        if (isControlled) {
          el.value = reactState;
        }
        out.textContent = `React mode: ${isControlled ? 'controlled' : 'uncontrolled'} · state=${reactState} · element=${el.getRawValue()}`;
      });

      const bump = actionButton(doc, 'Set React state = 75', () => {
        reactState = 75;
        el.value = reactState;
        out.textContent = `React mode: ${isControlled ? 'controlled' : 'uncontrolled'} · state=${reactState} · element=${el.getRawValue()}`;
      });

      target.append(stack(doc, el, row(doc, bump), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Dashboard threshold'],
      ['min', '0'],
      ['max', '100'],
      ['value', '35'],
      ['controlled', true],
      ['show-value', true],
    ]),
);
