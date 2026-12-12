import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F07',
  'Plural-aware messages',
  'Supports message templates with plural categories and optional selectors, so counts read correctly in languages with several forms. Templates are validated.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        messages: { count: '{count, plural, one {# item} other {# items}}' },
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const one = s.msg('count', { count: 1 });
        const many = s.msg('count', { count: 3 });
        void one;
        void many;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { messages: { count: '{count, plural, one {# item} other {# items}}' } });
const one = s.msg('count', { count: 1 });
const many = s.msg('count', { count: 3 });`,
  },
);
