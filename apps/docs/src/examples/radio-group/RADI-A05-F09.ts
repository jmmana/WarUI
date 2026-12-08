import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F09', {
  title: 'Error summary and focus on error',
  text: 'A summary lists the errors and its link focuses the group.',
  props: { required: true },
  setup({ element, button }) {
    const summary = element.ownerDocument.createElement('div');
    summary.setAttribute('role', 'status');
    element.before(summary);
    button('Check', () => {
      element.focusFirstError();
      summary.replaceChildren(
        ...element.errors.map((message) => {
          const link = element.ownerDocument.createElement('a');
          link.href = '#';
          link.textContent = message;
          link.addEventListener('click', (event) => {
            event.preventDefault();
            element.focus();
          });
          return link;
        }),
      );
    });
  },
});
