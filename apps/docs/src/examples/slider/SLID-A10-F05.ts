import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F05',
    title: 'Blazor integration',
    description:
      'Provides a Razor component with @bind-Value, RenderFragment slots, OnSliderChange callbacks, EditForm validation linkage, and prerendering hydration.',
    expectedBehavior:
      'Model binding, culture formatting, and validation state stay synchronized.',
    controls: [
      choice('binding', 'Blazor mode', 'bind-Value', [
        'bind-Value',
        'EditForm',
        'prerender',
      ]),
    ],
    render(target, { binding }) {
      const doc = target.ownerDocument;
      const model = { Confidence: 65, Culture: 'es-ES' };
      const el = slider(doc, '', [
        ['label', 'Model.Confidence'],
        ['min', '0'],
        ['max', '100'],
        ['value', String(model.Confidence)],
        ['locale', model.Culture],
        ['required', true],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(
        doc,
        `Blazor (${binding}): Model.Confidence=${model.Confidence} · Culture=${model.Culture}`,
      );
      el.addEventListener('war-slider-change', (e) => {
        model.Confidence = (
          e as CustomEvent<{ rawValue: number }>
        ).detail.rawValue;
        out.textContent = `Blazor (${binding}): Model.Confidence=${model.Confidence} · Valid=${el.validationErrors.length === 0}`;
      });

      const triggerValidation = actionButton(
        doc,
        'Validate EditForm',
        async () => {
          const ok = await el.validate({ show: true });
          out.textContent = `Blazor (${binding}): Valid=${ok} · Errors=${el.validationErrors.join(', ') || 'none'}`;
        },
      );

      target.append(stack(doc, el, row(doc, triggerValidation), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Model.Confidence'],
      ['min', '0'],
      ['max', '100'],
      ['value', '65'],
      ['show-value', true],
    ]),
);
