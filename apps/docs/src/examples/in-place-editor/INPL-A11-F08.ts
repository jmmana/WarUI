import {
  warInPlaceEditorExample,
  display,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F08',
  'Empty, loading and invalid data states',
  'Shows designed states for no data, loading, partial data and invalid values such as negative or missing numbers, with custom content, and never throws on bad input. Each state says what to do next.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { loading: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const loading = s.shadowRoot?.querySelector('[part=loading]') !== null;
        s.loading = false;
        s.value = '';
        s.emptyContent = 'No data';
        await s.updateComplete;
        const empty = display(s).getAttribute('aria-label');
        s.type = 'number';
        s.value = 'abc';
        await s.updateComplete;
        void empty;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { loading: true });
await s.updateComplete;
const loading = s.shadowRoot?.querySelector('[part=loading]') !== null;
s.loading = false;
s.value = '';
s.emptyContent = 'No data';
await s.updateComplete;
const empty = display(s).getAttribute('aria-label');
s.type = 'number';
s.value = 'abc';
await s.updateComplete;`,
  },
);
