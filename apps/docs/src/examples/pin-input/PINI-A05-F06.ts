import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F06',
  title: 'Box semantics',
  expectedBehavior: 'Each box has its position and filled state.',
  controls: [],
  attributes: () => [['value', '12']],
  setup: (el, { say, button }) => {
    button('Inspect boxes', () =>
      say(
        Array.from(el.shadowRoot?.querySelectorAll('input') ?? [])
          .map(
            (c) =>
              `${c.getAttribute('aria-label')} (${c.getAttribute('aria-description')})`,
          )
          .join('\n'),
      ),
    );
  },
});
