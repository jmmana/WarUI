import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';
import {
  inspectDivider,
  interactDivider,
  setDividerProperties,
} from '@warlockcode/warui';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F12',
  title: 'Testing utilities per framework',
  description:
    'Use public test helpers to set properties, perform supported interactions, and inspect accessible state.',
  apiName: 'inspectDivider / setDividerProperties / interactDivider',
  controls: [
    {
      name: 'action',
      label: 'Helper action',
      type: 'select',
      default: 'inspect',
      options: [
        { value: 'inspect', label: 'inspect' },
        { value: 'toggle', label: 'toggle' },
      ],
    },
  ],
  content: 'Tested section',
  attributes(v) {
    return [
      ['label', 'Tested section'],
      ['collapsible', true],
    ];
  },
  async configure(element) {
    await setDividerProperties(
      element as import('@warlockcode/warui').WarDivider,
      {
        label: 'Tested section',
        collapsible: true,
        expanded: true,
      },
    );
  },
  interact(element) {
    interactDivider(
      element as import('@warlockcode/warui').WarDivider,
      'toggle',
    );
  },
  run(element, v) {
    return `${String(v['action'])}: ${JSON.stringify(inspectDivider(element as import('@warlockcode/warui').WarDivider))}`;
  },
});
