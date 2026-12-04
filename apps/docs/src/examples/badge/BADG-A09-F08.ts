import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F08',
  title: 'Empty, loading and invalid data states',
  description:
    'Every data state has its own content and an accessible message: empty-text when there is nothing, loading with aria-busy and a spoken message, and invalid-content when the data is NaN, negative or text. health reports the state.',
  expectedBehavior: 'Each state shows its content and health value.',
  controls: [
    {
      name: 'state',
      label: 'State',
      type: 'select',
      default: 'invalid',
      options: [
        { value: 'ready', label: 'ready' },
        { value: 'empty', label: 'empty' },
        { value: 'loading', label: 'loading' },
        { value: 'invalid', label: 'invalid' },
      ],
    },
  ],
  apiName: 'emptyContent (emptyText), loading, invalid (invalidContent)',
  label: '',
  attributes: (v) => [
    v.state === 'ready'
      ? ['value', '7']
      : v.state === 'loading'
        ? ['loading', true]
        : ['value', '7'],
    ['empty-text', 'No data'],
    ['invalid-content', 'n/a'],
  ],
  setup: async (el, v) => {
    if (v.state === 'empty') el.removeAttribute('value');
    if (v.state === 'invalid') {
      el.removeAttribute('value');
      el.count = 'abc';
    }
  },
  readout: (el, v) => [
    `health: ${el.health}`,
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `busy: ${String(el.getAttribute('aria-busy'))}`,
  ],
  sourceAttributes: [
    ['empty-text', 'No data'],
    ['invalid-content', 'n/a'],
  ],
});
