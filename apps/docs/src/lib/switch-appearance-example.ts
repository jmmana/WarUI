import type { Example } from './examples.js';
import type { Attribute } from './element-example.js';
import {
  actionButton,
  choice,
  liveSwitch,
  switchExample,
  switchSource,
  type LiveSwitch,
} from './switch-example.js';

interface Feature {
  title: string;
  text: string;
  attrs: readonly Attribute[];
  controls?: Example['controls'];
  setup?: (
    el: LiveSwitch,
    target: HTMLElement,
    values: Record<string, unknown>,
  ) => void;
}

const features: Feature[] = [
  {
    title: 'Sizes and densities',
    text: 'Pick a size and a density; the track dimensions change.',
    attrs: [['size', 'md']],
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    setup: (el, _t, v) => {
      el.size = String(v.size ?? 'md');
      el.density = String(v.density ?? 'comfortable');
    },
  },
  {
    title: 'On and off labels inside the track',
    text: 'Short labels appear inside the track for each state.',
    attrs: [
      ['on-label', 'ON'],
      ['off-label', 'OFF'],
    ],
  },
  {
    title: 'Icons in the thumb and track',
    text: 'The thumb shows a different icon for each state.',
    attrs: [
      ['on-icon', '✓'],
      ['off-icon', '✕'],
    ],
  },
  {
    title: 'Label placement and description',
    text: 'Place the label before, after, above or below, with a description.',
    attrs: [['description', 'Receive updates by email.']],
    controls: [
      choice('labelPosition', 'Label position', 'end', [
        'start',
        'end',
        'top',
        'bottom',
      ]),
    ],
    setup: (el, _t, v) => {
      el.labelPosition = String(v.labelPosition ?? 'end');
    },
  },
  {
    title: 'Colours for each state',
    text: 'Set the on colour with the color property or the --war-switch-* tokens.',
    attrs: [['color', 'seagreen']],
    controls: [
      choice('color', 'Colour', 'seagreen', [
        'seagreen',
        'royalblue',
        'crimson',
      ]),
    ],
    setup: (el, _t, v) => {
      el.color = String(v.color ?? 'seagreen');
    },
  },
  {
    title: 'Shapes: pill, square and rounded',
    text: 'Choose the shape of the track and thumb.',
    attrs: [['shape', 'rounded']],
    controls: [choice('shape', 'Shape', 'pill', ['pill', 'square', 'rounded'])],
    setup: (el, _t, v) => {
      el.shape = String(v.shape ?? 'pill');
    },
  },
  {
    title: 'Thumb content and templates',
    text: 'A thumbTemplate function renders custom thumb content per state.',
    attrs: [],
    setup: (el) => {
      el.thumbTemplate = (state: string) => (state === 'on' ? '☀' : '☾');
    },
  },
  {
    title: 'Loading and busy indicator',
    text: 'A spinner shows in the thumb and toggling is blocked while loading.',
    attrs: [['loading', true]],
    setup: (el, t) => {
      actionButton(t, 'Toggle loading', () => {
        el.loading = !el.loading;
      });
    },
  },
  {
    title: 'Switch in a card or list row',
    text: 'The row variant spans the container with the label at the start.',
    attrs: [
      ['variant', 'row'],
      ['description', 'Sync across devices'],
    ],
  },
  {
    title: 'Segmented two-option switch',
    text: 'The segmented variant shows both options as segments.',
    attrs: [
      ['variant', 'segmented'],
      ['options', 'Monthly,Yearly'],
    ],
  },
  {
    title: 'Transitions and animation',
    text: 'Choose an animation style and duration for the thumb movement.',
    attrs: [
      ['animation', 'slide'],
      ['duration', '400'],
    ],
    controls: [
      choice('animation', 'Animation', 'slide', ['none', 'slide', 'fade']),
    ],
    setup: (el, _t, v) => {
      el.animation = String(v.animation ?? 'slide');
    },
  },
  {
    title: 'Tooltips and helper hints',
    text: 'A tooltip shows on hover and helpText stays visible below.',
    attrs: [
      ['tooltip', 'Turns on sync'],
      ['help-text', 'Changes apply immediately.'],
    ],
  },
];

export function switchAppearanceExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `SWIT-A03-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown switch appearance feature: ${featureId}`);
  return switchExample(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: feature.controls ?? [],
      render(target, values) {
        liveSwitch(target, 'Sync', feature.attrs, (el) =>
          feature.setup?.(el, target, values),
        );
      },
    },
    (frame) => switchSource(frame, 'Sync', feature.attrs),
  );
}
