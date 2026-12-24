import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F10',
  title: 'Disabled and non-selectable items',
  expected:
    'Disabled items cannot be selected, are skipped by ranges and select-all, and report why through selection-rejected.',
  controls: [
    choice('disabledBehavior', 'Disabled items', 'focusable', [
      'skip-focus',
      'focusable',
    ]),
    choice('showReasonTooltip', 'Reason tooltip', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      disabledBehavior: values.disabledBehavior as 'skip-focus' | 'focusable',
      isItemDisabled: (item) => (item as { status: string }).status === 'void',
      isItemSelectable: (item) =>
        (item as { status: string }).status !== 'archived',
      nonSelectableReason:
        values.showReasonTooltip === 'on'
          ? (item) =>
              `${(item as { status: string }).status} invoices cannot be selected`
          : undefined,
      activationTrigger: 'double-click',
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      status: id % 5 === 3 ? 'archived' : id % 7 === 5 ? 'void' : 'open',
      name: `Invoice ${id + 1}${id % 5 === 3 ? ' (archived)' : id % 7 === 5 ? ' (void)' : ''}`,
    }));
  },
});
