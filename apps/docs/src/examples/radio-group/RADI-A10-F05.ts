import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F05', {
  title: 'Blazor integration',
  text: 'The Blazor component supports @bind-Value, OnChange and content.',
  setup({ watch }) {
    watch('war-change');
  },
  code: {
    blazor:
      '<WarRadioGroup Label="Plan" @bind-Value="plan" OnChange="Save">\n  <option value="free">Free</option>\n  <option value="team">Team</option>\n</WarRadioGroup>',
  },
});
