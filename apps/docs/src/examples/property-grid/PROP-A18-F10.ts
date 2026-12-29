import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F10',
  title: 'Sanitized help content',
  description:
    'Markup is shown as text. With allowHtml, HTML is cleaned: scripts, handlers, styles and unsafe addresses never reach the page.',
  expectedBehavior:
    'No payload runs. With allowHtml off the markup is visible; with it on, the log lists what was removed.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'payload',
      label: 'payload',
      type: 'select',
      options: ['script', 'handler', 'link', 'svg', 'style', 'iframe'],
      default: 'handler',
    },
    {
      name: 'allow',
      label: 'help.allowHtml',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'tags',
      label: 'help.allowedTags',
      type: 'text',
      default: 'p b em a img',
    },
  ],
  sources: propertyGridSources(
    "grid.help = { allowHtml: true };\ngrid.addEventListener('war-content-sanitized', (event) =>\n  console.log(event.detail.removed),\n);",
  ),
  async render(target, values) {
    const payloads: Record<string, string> = {
      script: '<b>Safe</b><script>alert(1)</script>',
      handler: '<b>Safe</b><img src="x" alt="x" onerror="alert(1)">',
      link: '<b>Safe</b> <a href="javascript:alert(1)">link</a>',
      svg: '<b>Safe</b><svg onload="alert(1)"></svg>',
      style: '<b style="position:fixed">Safe</b><style>*{}</style>',
      iframe: '<b>Safe</b><iframe src="https://example.com"></iframe>',
    };
    const grid = await renderPropertyGrid(target, {
      help: {
        allowHtml: values['allow'] === true,
        allowedTags: String(values['tags'] ?? 'p b em a img').split(' '),
      },
      descriptors: {
        width: {
          description: payloads[String(values['payload'] ?? 'handler')]!,
        },
      },
      value: { width: 2, color: 'red' },
    });
    const show = addPanel(target, 'contentSanitized', true);
    grid.addEventListener('war-content-sanitized', (event) =>
      show((event as CustomEvent<{ removed: string[] }>).detail.removed.join()),
    );
    await grid.focusProperty('width');
  },
};

export default example;
