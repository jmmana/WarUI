import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F11',
  'Selection indicators',
  'Selection can be marked with a check, a checkbox or highlight only.',
  {
    attributes: [
      ['label', 'Indicator'],
      ['value', 'banana'],
    ],
    setup: ({ s, button }) => {
      for (const indicator of ['check', 'checkbox', 'highlight'] as const)
        button(indicator, () => {
          s.indicator = indicator;
        });
    },
    code: "for (const indicator of ['check', 'checkbox', 'highlight'] as const) button(indicator, () => { s.indicator = indicator; });",
  },
);
