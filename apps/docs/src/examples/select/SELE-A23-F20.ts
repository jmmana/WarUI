import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F20',
  'Highlight navigation',
  'Preview options without choosing them.',
  {
    options: plain,
    actions: {
      open: (el) => el.show(),
      next: (el) => (el.highlightNext as (...a: unknown[]) => unknown).call(el),
      previous: (el) =>
        (el.highlightPrevious as (...a: unknown[]) => unknown).call(el),
      first: (el) =>
        (el.highlightFirst as (...a: unknown[]) => unknown).call(el),
    },
    events: ['war-highlight-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
