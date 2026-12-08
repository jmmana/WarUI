import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F11', {
  title: 'Rich text and markup in labels',
  text: 'A safe subset of markup renders and anything else is dropped.',
  props: {
    options: [
      {
        value: 'a',
        labelHtml:
          '<strong>Accept</strong> the <a href="https://example.com">terms</a>',
      },
      { value: 'b', labelHtml: '<em>Decline</em><script>alert(1)</script>' },
    ],
  },
});
