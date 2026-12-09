import { selectDemo } from '../../lib/select-demo-kit.js';

const tags = ['Tag 1', 'Tag 2'];

export default selectDemo(
  'SELE-A04-F16',
  'In-Place Mutation and Manual Refresh',
  'Pushing into the array does nothing until refreshOptions() or a new optionsVersion.',
  {
    attributes: [['label', 'Tag']],
    options: tags,
    state: () => `array length: ${tags.length}`,
    actions: {
      'Push item': () => tags.push(`Tag ${tags.length + 1}`),
      'refreshOptions()': (el) =>
        (el as unknown as { refreshOptions(): void }).refreshOptions(),
      'optionsVersion + 1': (el) =>
        (el.optionsVersion = Number(el.optionsVersion ?? 0) + 1),
    },
  },
);
