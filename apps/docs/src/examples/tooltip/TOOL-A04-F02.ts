import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F02',
    title: 'Show once and remember dismissal',
    description: 'Show first-run guidance once, with optional storage.',
    expectedBehavior:
      'Show the hint and dismiss it. Further attempts are refused until Reset clears the seen state.',
    controls: [check('persist', 'Remember in this browser')],
    render(target, { persist }) {
      const { doc, button, guide, output } = demo(target);
      let storage: Storage | null = null;
      if (persist) {
        try {
          storage = doc.defaultView?.localStorage ?? null;
        } catch {
          storage = null;
        }
      }
      const state = output('Ready');
      const hint = guide(button('Saved filters'), {
        once: true,
        persistKey: 'docs-saved-filters',
        storage,
        content: 'You can reuse filters on your next visit.',
      });
      button('Show hint', () => {
        void hint.show().then((shown) => {
          state.textContent = shown ? 'Shown' : 'Already seen';
        });
      });
      button('Reset', () => {
        hint.reset();
        state.textContent = 'Ready';
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['once', true],
        ['persist-key', 'saved-filters'],
        ['content', 'You can reuse filters.'],
      ],
      'guide.storage = window.localStorage;',
    ),
);
