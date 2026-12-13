import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F10',
  title: 'Framework-idiomatic slots, templates and snippets',
  expected:
    'Header labels and indicators update immediately when items toggle. The disabled state is part of the slot context and rendered with muted text.',
  controls: [
    check('indicator', 'Custom indicator template', true),
    check('disabled', 'Disable item 2'),
  ],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () => '',
  setup(accordion, values) {
    accordion.items = ['One', 'Two', 'Three'].map((header, i) => ({
      value: `item-${i + 1}`,
      header,
      content: `${header} content`,
    }));
    accordion.disabledItems = values.disabled ? ['item-2'] : [];
    accordion.renderHeader = ({ expanded, disabled, itemValue }) =>
      `${itemValue}: ${disabled ? '(unavailable)' : expanded ? 'Show less' : 'Show more'}`;
    if (values.indicator)
      accordion.renderIndicator = ({ expanded }) => (expanded ? '−' : '+');
  },
});
