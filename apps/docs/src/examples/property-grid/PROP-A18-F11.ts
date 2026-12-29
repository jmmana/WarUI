import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F11',
  title: 'Safe links in help texts',
  description:
    'External links open in a new tab without access to this page, can be limited to domains, and a handler can take them over.',
  expectedBehavior:
    'A blocked domain is text with its address as title. With cancel on, the log shows the address and nothing opens.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'target',
      label: 'help.links.target',
      type: 'select',
      options: ['default', '_blank', '_self'],
      default: 'default',
    },
    {
      name: 'domains',
      label: 'help.links.allowedDomains',
      type: 'text',
      default: 'example.com',
    },
    {
      name: 'mark',
      label: 'externalIndicator',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'cancel',
      label: 'cancel the click',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.help = {\n  format: 'markdown',\n  links: { allowedDomains: ['example.com'], externalIndicator: true },\n};\ngrid.addEventListener('war-help-link-click', (event) => event.preventDefault());",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      help: {
        format: 'markdown',
        links: {
          ...((values['target'] === '_blank' ||
            values['target'] === '_self') && { target: values['target'] }),
          allowedDomains: [
            location.hostname,
            ...String(values['domains'] ?? 'example.com').split(' '),
          ],
          externalIndicator: values['mark'] !== false,
        },
      },
      descriptors: {
        width: {
          description:
            '[inside](/docs) [outside](https://docs.example.com/width) [other](https://example.org/)',
        },
      },
      value: { width: 2, color: 'red' },
    });
    const show = addPanel(target, 'helpLinkClick', true);
    grid.addEventListener('war-help-link-click', (event) => {
      show((event as CustomEvent<{ url: string }>).detail.url);
      if (values['cancel'] !== false) event.preventDefault();
    });
    await grid.focusProperty('width');
  },
};

export default example;
