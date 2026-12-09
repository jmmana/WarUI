import type { WarRadioGroup } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-radio-group',
  names: {
    html: 'war-radio-group',
    react: 'WarRadioGroup',
    angular: 'war-radio-group-angular',
    vue: 'WarRadioGroup',
    blazor: 'WarRadioGroup',
  },
});

const markup =
  '<option value="free" data-description="For one person">Free</option>' +
  '<option value="team">Team</option>' +
  '<option value="legacy" disabled>Legacy</option>';

interface Feature {
  title: string;
  text: string;
  attributes?: readonly Attribute[];
  setup?(element: WarRadioGroup, target: HTMLElement): void;
}

const features: Record<string, Feature> = {
  'A01-F01': {
    title: 'Options from markup and data',
    text: 'Options come from option children or from the options property.',
    setup(element, target) {
      const button = target.ownerDocument.createElement('war-button');
      button.type = 'button';
      button.textContent = 'Use data';
      button.addEventListener('click', () => {
        element.options = [
          { value: 'month', label: 'Monthly' },
          { value: 'year', label: 'Yearly' },
        ];
      });
      target.append(button);
    },
  },
  'A01-F02': {
    title: 'Value and checked state',
    text: 'The value decides which radio is checked.',
    attributes: [['value', 'team']],
  },
  'A01-F03': {
    title: 'Labels and descriptions',
    text: 'Each radio is named by its label and described by its description.',
  },
  'A01-F04': {
    title: 'Disabled options',
    text: 'The Legacy option cannot be chosen.',
  },
  'A02-F01': {
    title: 'Click and label selection',
    text: 'Clicking a radio or its text selects it.',
  },
  'A02-F02': {
    title: 'Arrow key navigation',
    text: 'Arrows move the selection, skip disabled options and wrap.',
    attributes: [['value', 'free']],
  },
  'A02-F08': {
    title: 'Controlled mode',
    text: 'The selection changes only after the owner assigns the value.',
    attributes: [
      ['value', 'free'],
      ['controlled', true],
    ],
    setup(element) {
      element.addEventListener('war-change', (event) => {
        element.value = (event as CustomEvent<{ value: string }>).detail.value;
      });
    },
  },
  'A03-F01': {
    title: 'Vertical and horizontal layouts',
    text: 'The orientation attribute lays options in a column or a row.',
    attributes: [['orientation', 'horizontal']],
  },
  'A03-F04': {
    title: 'Segmented control',
    text: 'The segmented variant joins the options into one bar.',
    attributes: [
      ['variant', 'segmented'],
      ['value', 'team'],
    ],
  },
  'A03-F12': {
    title: 'Group label, legend and hint',
    text: 'A visible legend and hint name and describe the group.',
    attributes: [['hint', 'You can change it later']],
  },
  'A07-F01': {
    title: 'Role and accessible name',
    text: 'The container is a radiogroup named by its label.',
  },
  'A07-F02': {
    title: 'Keyboard map',
    text: 'Tab enters the group once; arrows, Home, End and Space operate it.',
  },
  'A08-F02': {
    title: 'Light, dark and auto themes',
    text: 'Colors follow the theme of the surrounding region.',
    attributes: [['value', 'team']],
    setup(_element, target) {
      for (const theme of ['light', 'dark', 'auto']) {
        const button = target.ownerDocument.createElement('war-button');
        button.type = 'button';
        button.textContent = theme;
        button.addEventListener('click', () => {
          target.dataset.theme = theme;
        });
        target.append(button);
      }
    },
  },
  'A10-F02': {
    title: 'React integration',
    text: 'The React wrapper takes options and value and reports onChange.',
  },
};

export function radioGroupExample(featureId: string): Example {
  const feature = features[featureId.replace('RADI-', '')];
  if (!feature) throw new Error(`Unknown feature ${featureId}`);
  const attributes: readonly Attribute[] = [
    ['label', 'Plan'],
    ...(feature.attributes ?? []),
  ];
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
          attributes,
        ) as WarRadioGroup;
        element.innerHTML = markup;
        target.append(element);
        feature.setup?.(element, target);
      },
    },
    (frame) =>
      featureId === 'RADI-A10-F02' && frame === 'react'
        ? '<WarRadioGroup label="Plan" options={plans} value={plan} onChange={(event) => setPlan(event.detail.value)} />'
        : source(frame, markup, attributes),
  );
}
