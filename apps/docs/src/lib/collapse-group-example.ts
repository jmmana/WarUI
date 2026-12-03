import type { WarCollapseGroup } from '@warlockcode/warui';
import { defineElementExample } from './element-example.js';
import type { Control, Example } from './examples.js';

const { example, source } = defineElementExample({
  tag: 'war-accordion',
  names: {
    html: 'war-accordion',
    react: 'WarCollapseGroup',
    angular: 'war-accordion-angular',
    vue: 'WarCollapseGroup',
    blazor: 'WarCollapseGroup',
  },
});

export function collapseGroupExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  control: Control,
  configure: (
    group: WarCollapseGroup,
    value: string | number | boolean,
    target: HTMLElement,
  ) => void,
): Example {
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls: [control],
      render(target, values) {
        const group = target.ownerDocument.createElement('war-accordion');
        group.items = [
          {
            key: 'invoice',
            label: 'Invoice',
            content: 'Billing and payment information.',
          },
          {
            key: 'account',
            label: 'Account',
            content: 'Account owner and permissions.',
          },
          {
            key: 'support',
            label: 'Support',
            content: 'Contact and documentation.',
          },
        ];
        target.append(group);
        configure(group, values[control.name] ?? control.default, target);
      },
    },
    (frame) =>
      source(
        frame,
        '<war-collapse data-key="invoice" label="Invoice">Billing and payment information.</war-collapse>',
      ),
  );
}
