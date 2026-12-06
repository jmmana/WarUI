import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F11',
  title: 'Pseudo-locale and layout testing',
  description:
    'A test mode lengthens the visible text, mirrors the layout and marks untranslated strings; it is never spoken.',
  expectedBehavior:
    'Switch the mode: text expands, the layout mirrors and French strings are marked as untranslated.',
  controls: [
    choice('mode', 'Pseudo mode', 'full', ['off', 'expand', 'mirror', 'full']),
  ],
  render(target, { mode }) {
    const { button, tip } = demo(target);
    tip(button('Save'), {
      content: 'Save your changes before leaving',
      loading: true,
      locale: 'fr',
      pseudoLocale: String(mode) as 'off' | 'expand' | 'mirror' | 'full',
      open: true,
    });
  },
  source: '<button>Save</button>',
  attributes: [
    ['pseudo-locale', 'full'],
    ['locale', 'fr'],
    ['loading', true],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'pseudo-locale',
      type: 'off | expand | mirror | full',
      description: 'Layout test mode; the spoken text is unchanged.',
    },
  ],
});
