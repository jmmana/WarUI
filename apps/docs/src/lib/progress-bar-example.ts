import type { WarProgressBar } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-progress-bar',
  names: {
    html: 'war-progress-bar',
    react: 'WarProgressBar',
    angular: 'war-progress-bar-angular',
    vue: 'WarProgressBar',
    blazor: 'WarProgressBar',
  },
});

interface Feature {
  title: string;
  text: string;
  attributes: readonly Attribute[];
  setup?(element: WarProgressBar, target: HTMLElement): void;
}

function button(target: HTMLElement, label: string, action: () => void) {
  const node = target.ownerDocument.createElement('war-button');
  node.type = 'button';
  node.textContent = label;
  node.addEventListener('click', action);
  target.append(node);
}

const advance = (element: WarProgressBar, target: HTMLElement) =>
  button(target, 'Advance', () => {
    element.value = element.value >= element.max ? 0 : element.value + 10;
  });

const features: Record<string, Feature> = {
  'A01-F01': {
    title: 'Determinate value',
    text: 'The fill matches the value.',
    attributes: [['value', '40']],
    setup: advance,
  },
  'A01-F02': {
    title: 'Indeterminate mode',
    text: 'A moving segment shows activity without a value.',
    attributes: [['indeterminate', true]],
  },
  'A01-F03': {
    title: 'Custom minimum and maximum',
    text: 'The value is placed inside the min to max range.',
    attributes: [
      ['min', '200'],
      ['max', '400'],
      ['value', '250'],
    ],
  },
  'A01-F07': {
    title: 'Error and failed state',
    text: 'A failed task keeps its value and shows a message.',
    attributes: [
      ['value', '42'],
      ['status', 'error'],
      ['error-message', 'Upload failed'],
    ],
  },
  'A07-F01': {
    title: 'Role and accessible name',
    text: 'The progressbar role is named by the label.',
    attributes: [
      ['value', '60'],
      ['label', 'Course completion'],
    ],
  },
  'A07-F04': {
    title: 'Screen-reader announcements',
    text: 'Each quarter, completion and failures are announced politely.',
    attributes: [['value', '10']],
    setup: advance,
  },
  'A08-F02': {
    title: 'Light, dark and auto themes',
    text: 'Colors follow the theme of the surrounding region.',
    attributes: [['value', '70']],
    setup(_element, target) {
      for (const theme of ['light', 'dark', 'auto'])
        button(target, theme, () => {
          target.dataset.theme = theme;
        });
    },
  },
  'A10-F02': {
    title: 'React integration',
    text: 'The React wrapper passes value, max, label and status.',
    attributes: [
      ['value', '3'],
      ['max', '5'],
      ['label', 'Lessons'],
    ],
  },
};

export function progressBarExample(featureId: string): Example {
  const feature = features[featureId.replace('PROG-', '')];
  if (!feature) throw new Error(`Unknown feature ${featureId}`);
  return example(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: [],
      render(target) {
        const element = create(
          target.ownerDocument,
          '',
          feature.attributes,
        ) as WarProgressBar;
        target.append(element);
        feature.setup?.(element, target);
      },
    },
    (frame) => source(frame, '', feature.attributes),
  );
}
