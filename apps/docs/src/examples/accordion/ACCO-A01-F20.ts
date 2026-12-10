import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F20',
  title: 'Safe HTML content and sanitization',
  expected:
    'Markup in content-html is shown, while scripts, event handlers and javascript: links are removed.',
  controls: [],
  markup: () => item('safe', 'Sanitized', ' default-open'),
  setup: (accordion, _values, log) => {
    const first = accordion.getItems()[0]!;
    first.contentHtml =
      '<p onclick="alert(1)"><b>Bold</b> text</p><script>alert(2)</script><a href="javascript:alert(3)">link</a>';
    void first.updateComplete.then(() =>
      log(
        first.shadowRoot!.querySelector('.panel')!.innerHTML.includes('script')
          ? 'script kept'
          : 'script removed',
      ),
    );
  },
});
