import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F02',
  'Text and rich content',
  'Plain text stays text; markup is sanitised, so the script and the handler are removed.',
  {
    attributes: [['content', 'Plain <b>text</b>']],
    setup: ({ pop }) => {
      pop.contentHtml =
        '<p><b>Bold</b> and <a href="#">link</a></p><img alt="" src="x" onerror="alert(1)"><script>alert(2)</' +
        'script>';
    },
    code: 'pop.contentHtml = \'<p><b>Bold</b> and <a href="#">link</a></p><img alt="" src="x" onerror="alert(1)"><script>alert(2)</\' + \'script>\';',
  },
);
