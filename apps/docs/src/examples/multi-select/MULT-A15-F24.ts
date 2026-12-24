import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F24',
  'Blazor EditForm Integration',
  'In Blazor, <WarMultiSelectField TItem="string" @bind-Values="model.Regions" Name="Model.Regions" /> binds a List<string> inside an EditForm with DataAnnotationsValidator, ValidationMessage and the field CSS classes; add <WarElementValidator /> for the element messages. Here the element itself shows the rule.',
  [['label', 'Regions']],
  {
    form: true,
    setup: (f) => {
      f.name = 'regions';
      f.required = true;
      f.minSelected = 2;
      f.showErrors = true;
    },
    actions: [
      ['Validate', (f) => ({ valid: f.checkValidity(), message: f.validationMessage })],
    ],
  },
);
