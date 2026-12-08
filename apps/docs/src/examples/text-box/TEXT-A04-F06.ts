import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F06',
  'Dirty, Touched and Pristine State Model',
  'The dirty and touched attributes appear on the element after typing and leaving it.',
  {
    setup(field) {
      const state = field.ownerDocument.createElement('p');
      const show = () => {
        state.textContent = `dirty=${field.hasAttribute('dirty')} touched=${field.hasAttribute('touched')}`;
      };
      show();
      new MutationObserver(show).observe(field, { attributes: true });
      field.after(state);
    },
  },
);
