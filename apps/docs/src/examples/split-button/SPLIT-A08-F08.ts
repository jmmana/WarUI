import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F08',
  'Micro-frontend scoped custom element registration (defineWarSplitButton)',
  'defineWarSplitButton registers a scoped copy.',
  {
    setup: async ({ stage, log, el }) => {
      const { defineWarSplitButton } = await import('@warlockcode/warui');
      const tag = defineWarSplitButton(
        `acme${Math.random().toString(36).slice(2, 6)}`,
      );
      stage.append(el(tag, '', { label: tag }));
      log(`registered ${tag}`);
    },
    code: "const { defineWarSplitButton } = await import('@warlockcode/warui');\nconst tag = defineWarSplitButton(`acme${Math.random().toString(36).slice(2, 6)}`);\nstage.append(el(tag, '', { label: tag }));\nlog(`registered ${tag}`);",
  },
);
