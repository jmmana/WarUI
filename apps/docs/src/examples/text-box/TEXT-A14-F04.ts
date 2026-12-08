import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F04',
  'State data attributes for assertions',
  'dirty and touched are reflected as attributes tests can query.',
  {
    setup(field) {
      const state = field.ownerDocument.createElement('p');
      const show = () => {
        state.textContent =
          field
            .getAttributeNames()
            .filter((name) =>
              ['dirty', 'touched', 'disabled', 'readonly', 'required'].includes(
                name,
              ),
            )
            .join(' ') || 'pristine';
      };
      show();
      new MutationObserver(show).observe(field, { attributes: true });
      field.after(state);
    },
  },
);
