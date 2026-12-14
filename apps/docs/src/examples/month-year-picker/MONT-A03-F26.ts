import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F26',
  'Bulk selection presets and patterns',
  'Applies discrete pattern presets relative to a reference date in replace or merge mode, skipping disabled items and clearing highlight after manual edits.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.presetReferenceDate = new Date(2025, 11, 1);
      s.multiPresets = [
        {
          id: 'dec-3y',
          label: 'Dec last 3 years',
          resolve: (d) =>
            [0, 1, 2].map((off) => ({ year: d.getFullYear() - off, month: 12 })),
        },
      ];
      s.show();
      await s.updateComplete;
      demo.button('Apply Dec last 3 years', async () => {
        s.applyMultiPreset('dec-3y');
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.multiPresets = [{ id: 'dec-3y', label: 'Dec last 3 years', resolve: (d) => [0, 1, 2].map((o) => ({ year: d.getFullYear() - o, month: 12 })) }];
picker.applyMultiPreset('dec-3y');`,
  },
);
