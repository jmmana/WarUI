import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F05',
  'Blazor integration',
  'The Blazor component binds Value and raises OnChange; the model panel follows the element.',
  {
    setup: ({ s, log, button }) => {
      const model = { Value: '', Strokes: 0 };
      const show = () => log(JSON.stringify(model));
      s.addEventListener('war-change', () => {
        model.Value = s.value;
        model.Strokes = s.getState().strokes;
        show();
      });
      button('Sign', () =>
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]),
      );
      button('Model sets Value', () => {
        s.value = '';
        model.Value = '';
        model.Strokes = 0;
        show();
      });
    },
    code: '// Blazor\n// <WarSignaturePad @bind-Value="model.Value" OnChange="Changed" Label="Your signature" />',
  },
);
