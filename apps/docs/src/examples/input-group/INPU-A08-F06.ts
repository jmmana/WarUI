import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F06',
  'State attributes for styling',
  'Host data attributes let styles follow the state.',
  {
    attributes: [
      ['label', 'Required'],
      ['required', true],
    ],
    setup: ({ g, stage, button, el }) => {
      stage.append(
        el(
          'style',
          'war-input-group[data-dirty]::part(label)::after{content:" (edited)"} war-input-group[data-status=error]::part(label){text-decoration:underline wavy}',
        ),
      );
      button('Validate', () => g.validate());
    },
    code: "stage.append(el('style', 'war-input-group[data-dirty]::part(label)::after{content:\" (edited)\"} war-input-group[data-status=error]::part(label){text-decoration:underline wavy}'));\nbutton('Validate', () => g.validate());",
  },
);
