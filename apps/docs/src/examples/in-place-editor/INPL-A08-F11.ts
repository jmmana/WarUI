import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F11',
  'Scoped theming and inheritance',
  'Applies a theme to any part of a page, such as a card or a dialog, with nested overrides and portal content that still inherits from its owner, so everything matches. Only changed tokens are written.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { theme: 'auto' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.parentElement?.setAttribute('data-war-theme', 'dark');
        s.requestUpdate();
        await s.updateComplete;
        const scoped = s.resolvedTheme;
        s.parentElement?.setAttribute('data-war-theme', 'light');
        void scoped;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { theme: 'auto' });
s.parentElement?.setAttribute('data-war-theme', 'dark');
s.requestUpdate();
await s.updateComplete;
const scoped = s.resolvedTheme;
s.parentElement?.setAttribute('data-war-theme', 'light');`,
  },
);
