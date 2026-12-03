import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F05',
    title: 'Copy as rich text and HTML',
    description:
      'Writes sanitised HTML with a plain-text fallback. The HTML is parsed in an inert document and is never inserted into the page.',
    expectedBehavior:
      'Paste into a rich editor to get formatting; plain-text fields get the text only. Scripts and event handlers are removed. Browsers without rich clipboard support receive plain text.',
    controls: [choice('format', 'Format', 'html', ['html', 'text'])],
    render(target, { format }) {
      const element = copyButton(target, 'Copy formatted', [
        ['format', String(format)],
      ]);
      element.html =
        '<h3>WarUI</h3><p>Copy <b>rich</b> text <i onclick="alert(1)">safely</i>.</p><script>alert(1)</script>';
      element.value = 'WarUI - Copy rich text safely.';
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy formatted',
      [['format', 'html']],
      "el.html = '<p>Copy <b>rich</b> text</p>';",
    ),
);
