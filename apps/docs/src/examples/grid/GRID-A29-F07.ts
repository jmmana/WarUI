import { renderGridLink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const urls = [
  'https://example.org/docs',
  '../relative',
  'javascript:',
  'JaVaScRiPt:',
  '  https://docs.example.org/help  ',
  'data:text/plain,literal',
  'https%3A%2F%2Fexample.org',
  'mailto:help@example.org',
  'tel:+12025550123',
];
const source = `renderGridLink(cell, row.website, row.label, { urlPolicy: { allowedProtocols: ['https'] } });`;

export default {
  featureId: 'GRID-A29-F07',
  title: 'Validated link columns',
  description:
    'Validate destinations with the browser URL parser before creating links.',
  expectedBehavior:
    'Blocked links are shown as text and recorded in the event log.',
  controls: [
    {
      name: 'relative',
      label: 'Allow relative URLs',
      type: 'checkbox',
      default: false,
    },
    { name: 'hosts', label: 'Allowed hosts', type: 'text', default: '' },
    {
      name: 'protocols',
      label: 'Allowed protocols',
      type: 'text',
      default: 'https,http,mailto,tel',
    },
  ],
  api: [
    { kind: 'Method', name: 'inspectGridUrl' },
    { kind: 'Method', name: 'renderGridLink' },
    { kind: 'Property', name: 'onUrlBlocked' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Website destinations';
    const heading = doc.createElement('th');
    heading.scope = 'col';
    heading.textContent = 'Website';
    table.createTHead().insertRow().append(heading);
    const body = table.createTBody();
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Blocked URL events');
    const count = doc.createElement('p');
    count.setAttribute('role', 'status');
    const hosts = String(values.hosts)
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    for (const url of urls) {
      renderGridLink(body.insertRow().insertCell(), url, url, {
        urlPolicy: {
          allowRelative: values.relative === true,
          allowedProtocols: String(values.protocols)
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean),
          ...(hosts.length && { allowedHosts: hosts }),
        },
        onUrlBlocked(event) {
          const item = doc.createElement('li');
          item.textContent = `${event.value} · ${event.reason}`;
          log.append(item);
        },
      });
    }
    count.textContent = `${log.children.length} blocked destinations`;
    target.append(table, count, log);
  },
} satisfies Example;
