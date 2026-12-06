import type { WarSlider, WarSliderKeymapActionDetail } from '@warlockcode/warui';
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
    featureId: 'SLID-A07-F02',
    title: 'Keyboard map',
    description:
      'Publishes all active keyboard shortcuts for help panels and aria-keyshortcuts, ignores IME composition, and avoids hijacking Ctrl/Meta browser shortcuts.',
    expectedBehavior:
      'Pressing keys or choosing a shortcut updates the slider, logs each mapped action, and displays the full keymap panel.',
    controls: [
      choice('sampleKey', 'Trigger key', 'ArrowRight', [
        'ArrowRight',
        'ArrowLeft',
        'PageUp',
        'Home',
        'End',
        'k',
      ]),
    ],
    render(target, { sampleKey }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Keyboard mapped level'],
        ['min', '0'],
        ['max', '100'],
        ['value', '40'],
        ['show-keymap', true],
        ['show-value', true],
      ]) as WarSlider;
      el.keymap = { k: 'increment', j: 'decrement', r: 'reset' };

      const out = readout(doc, 'Last key action: none yet');
      el.addEventListener('war-slider-keymap-action', (event) => {
        const detail = (event as CustomEvent<WarSliderKeymapActionDetail>).detail;
        out.textContent = `Key "${detail.key}" -> ${detail.action} (value=${el.getRawValue()})`;
      });

      void el.updateComplete.then(() => {
        const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
        thumb?.dispatchEvent(
          new KeyboardEvent('keydown', { key: String(sampleKey), bubbles: true }),
        );
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Keyboard mapped level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['show-keymap', true],
      ['show-value', true],
    ]),
);
