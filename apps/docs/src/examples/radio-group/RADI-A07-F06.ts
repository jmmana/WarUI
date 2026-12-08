import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F06', {
  title: 'Item-level semantics',
  text: 'Each radio exposes its name, position and set size.',
  setup({ element, button }) {
    button('Inspect', () =>
      [...(element.shadowRoot?.querySelectorAll('input') ?? [])].map(
        (input) =>
          `${input.value}: ${input.getAttribute('aria-posinset')} of ${input.getAttribute('aria-setsize')}`,
      ),
    );
  },
});
