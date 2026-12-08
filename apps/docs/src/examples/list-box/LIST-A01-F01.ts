import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F01',
  'Items from markup and data',
  'Options come from the items property, with configurable value and text fields, or from option children.',
  {
    attributes: [
      ['label', 'Countries'],
      ['value-field', 'code'],
      ['text-field', 'name'],
    ],
    setup: ({ s, stage, button, make }) => {
      s.items = [
        { code: 'co', name: 'Colombia' },
        { code: 'mx', name: 'Mexico' },
        { code: 'pe', name: 'Peru' },
      ];
      const markup = make({ label: 'From markup' });
      markup.items = [];
      markup.innerHTML =
        '<option value="s">Small</option><option value="l" selected>Large</option>';
      stage.append(markup);
      button('Add Chile', () => {
        s.items = [...s.items, { code: 'cl', name: 'Chile' }];
      });
    },
    code: "s.items = [{ code: 'co', name: 'Colombia' }, { code: 'mx', name: 'Mexico' }, { code: 'pe', name: 'Peru' }];\nconst markup = make({ label: 'From markup' });\nmarkup.items = [];\nmarkup.innerHTML = '<option value=\"s\">Small</option><option value=\"l\" selected>Large</option>';\nstage.append(markup);\nbutton('Add Chile', () => { s.items = [...s.items, { code: 'cl', name: 'Chile' }]; });",
  },
);
