import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F11',
  'Popup Width: Match Input, Auto or Fixed',
  'The list matches the field, fits its content or takes a fixed width.',
  [],
  {
    options: ['Short', 'A considerably longer option label that needs room'],
    actions: ['anchor', 'auto', '24rem'].map(
      (v) =>
        [
          v,
          (box) => {
            box.popupWidth = v as never;
            box.show();
            return { popupWidth: v };
          },
        ] as const,
    ),
  },
);
