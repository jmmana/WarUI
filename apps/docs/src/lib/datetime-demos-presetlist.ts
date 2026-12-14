import { presetDemos } from './datetime-demos-presets.js';
import type { Feature } from './datetime-feature.js';

const like = (old: string, title: string): Feature => ({
  ...presetDemos[`DATE-A09-${old}`]!,
  title,
});

export const presetListDemos: Record<string, Feature> = {
  'DATE-A09-F01': like('F01', 'Built-in single-date presets'),
  'DATE-A09-F02': like('F02', 'Built-in range presets'),
  'DATE-A09-F03': like('F07', 'User-defined static presets'),
  'DATE-A09-F04': like('F08', 'Function-valued presets'),
  'DATE-A09-F05': like('F17', 'Relative-date expressions'),
  'DATE-A09-F06': like('F04', 'Expression anchors and period rounding'),
  'DATE-A09-F07': like('F05', 'Presets sidebar placement'),
  'DATE-A09-F09': like('F06', 'Active preset highlighting'),
  'DATE-A09-F12': like('F12', 'Preset accelerator keys'),
  'DATE-A09-F13': like('F11', 'Apply behaviour: instant vs staged confirm'),
  'DATE-A09-F14': like('F23', 'Cancelable preset events'),
  'DATE-A09-F15': like('F09', 'Grouped presets with headings'),
  'DATE-A09-F16': like('F13', 'Locale-aware labels and week start'),
  'DATE-A09-F17': like('F14', 'Time-aware presets and time zones'),
  'DATE-A09-F18': like('F16', 'Fiscal period presets'),
  'DATE-A09-F19': like('F10', 'Presets respecting min, max and disabled dates'),
  'DATE-A09-F20': like('F19', 'Injectable reference date and day rollover'),
  'DATE-A09-F21': like('F22', 'Resolved-range preview and descriptions'),
  'DATE-A09-F22': like('F24', 'Responsive preset layout'),
  'DATE-A09-F23': like('F26', 'Programmatic preset API'),
};
