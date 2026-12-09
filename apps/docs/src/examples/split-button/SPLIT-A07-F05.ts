import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F05',
  'Non-Latin numeral scripts (arab, deva, thai) for numeric badges',
  'numberingSystem writes badge counts with native digits.',
  {
    setup: async ({ d, button }) => {
      for (const [lang, system] of [
        ['ar', 'arab'],
        ['hi', 'deva'],
        ['th', 'thai'],
      ] as const)
        button(system, async () => {
          d.lang = lang;
          d.numberingSystem = system;
          await d.updateComplete;
          d.primaryBadge = d.format.number(2048);
        });
    },
    code: "for (const [lang, system] of [['ar', 'arab'], ['hi', 'deva'], ['th', 'thai']] as const)\n  button(system, async () => { d.lang = lang; d.numberingSystem = system; await d.updateComplete; d.primaryBadge = d.format.number(2048); });",
  },
);
