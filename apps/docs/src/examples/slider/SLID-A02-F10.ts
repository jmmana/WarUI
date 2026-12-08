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
    featureId: 'SLID-A02-F10',
    title: 'Press, hover and focus feedback',
    description:
      'Exposes distinct hover, pressed, focused, and dragging states with a value bubble and contrast-safe focus ring.',
    expectedBehavior:
      'Hovering, focusing, pressing, or dragging the slider updates visual feedback, value bubble visibility, and live states.',
    controls: [
      choice('valueBubble', 'Value bubble', 'auto', [
        'auto',
        'always',
        'never',
      ]),
    ],
    render(target, { valueBubble }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Opacity'],
        ['value', '65'],
        ['value-bubble', String(valueBubble)],
        ['show-value', true],
      ]) as HTMLElement & {
        states: {
          hover: boolean;
          pressed: boolean;
          focused: boolean;
          dragging: boolean;
        };
      };
      const status = readout(doc, 'States: idle');
      const refresh = () => {
        const s = el.states;
        const active = Object.entries(s)
          .filter(([, v]) => v)
          .map(([k]) => k);
        status.textContent = `States: ${active.length ? active.join(', ') : 'idle'}`;
      };
      for (const ev of [
        'pointerenter',
        'pointerleave',
        'pointerdown',
        'pointerup',
        'focusin',
        'focusout',
      ]) {
        el.addEventListener(ev, () => queueMicrotask(refresh));
      }
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Opacity'],
      ['value', '65'],
      ['value-bubble', 'auto'],
      ['show-value', true],
    ]),
);
