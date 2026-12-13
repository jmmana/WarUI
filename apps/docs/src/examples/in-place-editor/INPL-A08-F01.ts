import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F01',
  'Design tokens',
  'Styles every visual detail from named tokens for colour, spacing, radius, border, typography and elevation, with documented defaults, cascading from the page, a theme or one element. Overrides never need extra specificity.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.style.setProperty('--war-in-place-editor-padding', '1rem');
        const override = s.style.getPropertyValue(
          '--war-in-place-editor-padding',
        );
        const css = s.exportTokens();
        void override;
        void css;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.style.setProperty('--war-in-place-editor-padding', '1rem');
const override = s.style.getPropertyValue('--war-in-place-editor-padding');
const css = s.exportTokens();`,
  },
);
