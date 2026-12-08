import { checkboxExample } from './checkbox-example.js';
import type { Control, Example } from './examples.js';

const choose = (
  name: string,
  label: string,
  value: string,
  options: string[],
): Control => ({
  name,
  label,
  type: 'select',
  default: value,
  options: options.map((option) => ({ value: option, label: option })),
});

const examples: Array<Pick<Example, 'title' | 'description' | 'controls'>> = [
  {
    title: 'Visible label text',
    description: 'Edit the label and click its text to toggle the checkbox.',
    controls: [
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: 'Weekly newsletter',
      },
    ],
  },
  {
    title: 'Label at inline start or end',
    description:
      'Move the label before or after the checkbox in the current writing direction.',
    controls: [
      choose('labelPosition', 'Label position', 'end', ['start', 'end']),
    ],
  },
  {
    title: 'Supporting description text',
    description:
      'Add supporting text that is visually secondary and announced as a description.',
    controls: [
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        default: 'We use aggregate data to improve the product.',
      },
    ],
  },
  {
    title: 'Rich label with an operable link',
    description:
      'Click the text to toggle; activate the terms link to follow it without toggling.',
    controls: [
      {
        name: 'richLabel',
        label: 'Use rich label content',
        type: 'checkbox',
        default: true,
      },
    ],
  },
  {
    title: 'Required indicator and constraint',
    description:
      'Mark the choice as required and expose the same requirement to assistive technology and form validation.',
    controls: [
      { name: 'required', label: 'Required', type: 'checkbox', default: true },
    ],
  },
  {
    title: 'Visually hidden accessible label',
    description:
      'Hide the label from visual layout while retaining a stable accessible name.',
    controls: [
      {
        name: 'hideLabel',
        label: 'Hide label visually',
        type: 'checkbox',
        default: true,
      },
      {
        name: 'ariaLabel',
        label: 'Accessible name',
        type: 'text',
        default: 'Subscribe to weekly news',
      },
    ],
  },
  {
    title: 'Wrapping and text alignment',
    description:
      'Compare wrapping and first-line or centered checkbox alignment with long content.',
    controls: [
      {
        name: 'labelWrap',
        label: 'Allow label wrapping',
        type: 'checkbox',
        default: true,
      },
      choose('align', 'Vertical alignment', 'start', ['start', 'center']),
    ],
  },
  {
    title: 'Custom label slot',
    description:
      'Supply label content with inline markup and inspect its accessible name.',
    controls: [
      {
        name: 'richLabel',
        label: 'Use custom label slot',
        type: 'checkbox',
        default: true,
      },
    ],
  },
  {
    title: 'Error and helper association',
    description:
      'Add helper and error text and inspect the checkbox description and invalid state.',
    controls: [
      {
        name: 'helperText',
        label: 'Helper text',
        type: 'text',
        default: 'Choose this only if you agree.',
      },
      {
        name: 'error',
        label: 'Error',
        type: 'text',
        default: 'You must accept the terms to continue.',
      },
    ],
  },
  {
    title: 'Inline and stacked content layout',
    description:
      'Arrange label and description inline or in a stacked reading order.',
    controls: [
      choose('layout', 'Content layout', 'stacked', ['inline', 'stacked']),
    ],
  },
  {
    title: 'Description with a hidden visual label',
    description:
      'Keep an accessible label while showing a description beside the control.',
    controls: [
      {
        name: 'hideLabel',
        label: 'Hide label visually',
        type: 'checkbox',
        default: true,
      },
      {
        name: 'ariaLabel',
        label: 'Accessible name',
        type: 'text',
        default: 'Enable product updates',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        default: 'Receive occasional product announcements.',
      },
    ],
  },
  {
    title: 'Long content in a narrow layout',
    description:
      'Resize the example area and check that long text wraps without overflowing the checkbox row.',
    controls: [
      {
        name: 'label',
        label: 'Long label',
        type: 'text',
        default:
          'I agree that the selected preferences may be used to personalize communications and can be updated at any time.',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        default: 'The full choice remains readable at narrow widths.',
      },
    ],
  },
];

const sources = {
  html: '<war-checkbox label="Weekly newsletter" description="Occasional product updates" required></war-checkbox>',
  react:
    '<WarCheckbox label="Weekly newsletter" description="Occasional product updates" required />',
  angular:
    '<war-checkbox label="Weekly newsletter" description="Occasional product updates" required></war-checkbox>',
  vue: '<WarCheckbox label="Weekly newsletter" description="Occasional product updates" required />',
  blazor:
    '<WarCheckbox Label="Weekly newsletter" Description="Occasional product updates" Required="true" />',
} as const;

export function checkboxLabelExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = examples[index];
  if (
    !feature ||
    featureId !== `CHEC-A02-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox label feature: ${featureId}`);
  const base = checkboxExample('CHEC-A01-F01');
  return {
    ...base,
    featureId,
    title: feature.title,
    description: feature.description,
    expectedBehavior: feature.description,
    controls: feature.controls,
    sources,
    api: [
      {
        kind: 'property',
        name: 'label, labelPosition, hideLabel',
        description: 'Set the visible label or its layout.',
      },
      {
        kind: 'property',
        name: 'description, helperText, error',
        description:
          'Associate supporting and validation text with the control.',
      },
      {
        kind: 'slot',
        name: 'label',
        description: 'Provide rich label content.',
      },
    ],
  };
}
