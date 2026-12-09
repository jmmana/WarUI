import { blazorSampleExample } from '../../lib/blazor-sample-example.js';

export default blazorSampleExample({
  featureId: 'CURR-A10-F05',
  component: 'WarCurrencyInput',
  section: 'Currency input',
  element: 'war-currency-input',
  binding: '@bind-Amount',
});
