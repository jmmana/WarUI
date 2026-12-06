import {
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F12',
    title: 'Linked value display',
    description:
      'Binds a text or number input to the slider with forgiving locale parsing and loop-free two-way sync.',
    expectedBehavior:
      'Typing into the linked input updates the slider and dragging the slider updates the input; invalid text reports an error.',
    controls: [
      {
        name: 'initial',
        label: 'Initial value',
        type: 'number',
        default: 60,
      },
    ],
    render(target, { initial }) {
      const doc = target.ownerDocument;
      const input = doc.createElement('input');
      input.type = 'text';
      input.setAttribute('aria-label', 'Linked volume value');
      input.style.inlineSize = '6rem';

      const el = slider(doc, '', [
        ['label', 'Volume'],
        ['value', String(initial)],
      ]) as HTMLElement & { syncWith: HTMLElement | null };
      el.syncWith = input;

      const status = readout(doc, 'Synced');
      el.addEventListener('war-slider-sync-error', (event) => {
        const detail = (event as CustomEvent<{ message: string }>).detail;
        status.textContent = detail.message;
      });
      el.addEventListener('war-slider-input', () => {
        status.textContent = 'Synced';
      });

      target.append(stack(doc, el, row(doc, input, status)));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Volume'],
      ['value', '60'],
      ['sync-with', '#volume-input'],
    ]),
);
