import {
  choice,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const PRESETS: Record<
  string,
  readonly { key: string; name: string }[]
> = {
  sizes: [
    { key: 'xs', name: 'XS' },
    { key: 'sm', name: 'Small' },
    { key: 'md', name: 'Medium' },
    { key: 'lg', name: 'Large' },
    { key: 'xl', name: 'XL' },
  ],
  priority: [
    { key: 'low', name: 'Low' },
    { key: 'med', name: 'Medium' },
    { key: 'high', name: 'High' },
    { key: 'crit', name: 'Critical' },
  ],
};

export default sliderExample(
  {
    featureId: 'SLID-A01-F06',
    title: 'Named stops and categories',
    description:
      'Maps slider positions evenly onto named stops from data, using the stop key as the value.',
    expectedBehavior:
      'The thumb snaps between evenly spaced stops and emits the stop key on change.',
    controls: [choice('preset', 'Stops', 'sizes', ['sizes', 'priority'])],
    render(target, { preset }) {
      const doc = target.ownerDocument;
      const list = PRESETS[String(preset)] ?? PRESETS['sizes']!;
      const el = slider(doc, '', [
        ['label', 'Category'],
        ['label-field', 'name'],
        ['show-value', true],
      ]) as HTMLElement & {
        stops: readonly Record<string, unknown>[];
        value: string;
      };
      el.stops = list;
      el.value = list[1]?.key ?? 'sm';
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Category'],
      ['label-field', 'name'],
      ['show-value', true],
    ]),
);
