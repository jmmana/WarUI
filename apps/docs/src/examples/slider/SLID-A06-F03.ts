import type { WarSlider, WarSliderPreviewEffectMode } from '@warlockcode/warui';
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
    featureId: 'SLID-A06-F03',
    title: 'Brightness and colour controls',
    description:
      'Controls display or colour settings with a live visual preview, data-driven presets, and a built-in reset button.',
    expectedBehavior:
      'Dragging or selecting a preset updates the live preview card filter immediately; clicking Reset restores the default value.',
    controls: [
      choice('mode', 'Effect mode', 'brightness', [
        'brightness',
        'contrast',
        'saturate',
        'hue',
        'opacity',
      ]),
    ],
    render(target, { mode }) {
      const doc = target.ownerDocument;
      const effectMode = String(mode) as WarSliderPreviewEffectMode;

      const card = doc.createElement('div');
      card.style.padding = 'var(--war-space-md)';
      card.style.borderRadius = 'var(--war-radius-md)';
      card.style.border = '1px solid var(--war-color-border)';
      card.style.background = 'var(--war-color-surface-raised)';
      card.style.color = 'var(--war-color-text)';
      card.textContent = `Target surface (${effectMode} preview)`;

      const el = slider(doc, '', [
        ['label', `Display ${effectMode}`],
        ['min', '20'],
        ['max', '200'],
        ['default-value', '100'],
        ['value', '100'],
        ['unit', '%'],
        ['reset-button', true],
        ['show-value', true],
      ]) as WarSlider;
      el.preview = {
        mode: effectMode,
        target: card,
        label: `${effectMode} preview`,
      };
      el.presets = [
        { label: 'Low', value: 50 },
        { label: 'Balanced', value: 100 },
        { label: 'Vivid', value: 160 },
      ];

      const out = readout(doc, `Value: 100% | Mode: ${effectMode}`);
      el.addEventListener('war-slider-input', () => {
        out.textContent = `Value: ${el.getRawValue()}% | Filter: ${card.style.filter || card.style.opacity || 'default'}`;
      });
      el.addEventListener('war-slider-change', () => {
        out.textContent = `Committed: ${el.getRawValue()}% | Filter: ${card.style.filter || card.style.opacity || 'default'}`;
      });

      target.append(stack(doc, el, card, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Display brightness'],
      ['min', '20'],
      ['max', '200'],
      ['default-value', '100'],
      ['value', '100'],
      ['preview', 'brightness'],
      ['reset-button', true],
      ['show-value', true],
    ]),
);
