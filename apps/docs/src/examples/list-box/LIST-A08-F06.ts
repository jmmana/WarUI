import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F06',
  'State attributes for styling',
  'data-state and custom states let CSS react to selection and errors.',
  {
    setup: ({ s, stage, button, el }) => {
      stage.append(
        el('style', 'war-list-box:state(selected){outline:2px dashed}'),
      );
      button('Select', () => s.select('apple'));
      button('Clear', () => s.clear());
    },
    code: "stage.append(el('style', 'war-list-box:state(selected){outline:2px dashed}'));\nbutton('Select', () => s.select('apple'));\nbutton('Clear', () => s.clear());",
  },
);
