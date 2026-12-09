import {
  createWarSliderApiAdapter,
  createWarSliderFlatRowAdapter,
  createWarSliderNestedAdapter,
  createWarSliderScaleAdapter,
  type WarSlider,
  type WarSliderAdapter,
} from '@warlockcode/warui';
import {
  choice,
  preformatted,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F09',
    title: 'Data adapters',
    description:
      'Bidirectional adapters convert flat rows, nested objects, API payloads, and normalized scales to and from WarSlider values without changing legacy models.',
    expectedBehavior:
      'Switching adapters changes the external data shape while keeping the slider display consistent.',
    controls: [
      choice('adapter', 'Adapter', 'flat', ['flat', 'nested', 'api', 'scale']),
    ],
    render(target, { adapter }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Adapted volume'],
        ['min', '0'],
        ['max', '100'],
        ['show-value', true],
      ]) as WarSlider;

      const presets: Record<
        string,
        { adapter: WarSliderAdapter<any, any>; sample: unknown }
      > = {
        flat: {
          adapter: createWarSliderFlatRowAdapter('volume'),
          sample: { id: 'ch-1', volume: 60 },
        },
        nested: {
          adapter: createWarSliderNestedAdapter('audio.output.gain'),
          sample: { audio: { output: { gain: 60 } } },
        },
        api: {
          adapter: createWarSliderApiAdapter({
            dataPath: 'data.attributes',
            valueKey: 'ratio',
            scaleFactor: 100,
            precision: 2,
          }),
          sample: { data: { attributes: { ratio: 0.6 } } },
        },
        scale: {
          adapter: createWarSliderScaleAdapter({ scale: 100, precision: 2 }),
          sample: 0.6,
        },
      };

      const selected = presets[String(adapter)] ?? presets.flat!;
      el.adapter = selected.adapter;
      el.fromModel(selected.sample);

      const modelOut = preformatted(doc);
      const out = readout(doc);
      const refresh = () => {
        const converted = el.toModel();
        modelOut.textContent = `toModel(): ${JSON.stringify(converted)}`;
        out.textContent = `adapter="${adapter}" · sliderValue=${el.getValue()}`;
      };
      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);
      refresh();

      target.append(stack(doc, el, modelOut, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Adapted volume'],
      ['min', '0'],
      ['max', '100'],
      ['value', '60'],
      ['show-value', true],
    ]),
);
