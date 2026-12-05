import { renderGridImage } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const png =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAHnOcQAAAAABJRU5ErkJggg==';
const people = [
  { name: 'Ada (approved CDN)', src: 'https://cdn.example.org/ada.png' },
  {
    name: 'Grace (unknown host)',
    src: 'https://tracker.example.net/pixel.gif',
  },
  {
    name: 'Linus (SVG data URI)',
    src: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=',
  },
  { name: 'Alan (script scheme)', src: 'javascript:alert(1)' },
  { name: 'Hedy (raster data URI)', src: png },
];
const source = `renderGridImage(cell, row.src, { alt: row.name, imagePolicy: { allowedHosts: ['cdn.example.org'], blockRemoteUntilConsent: true } });`;

export default {
  featureId: 'GRID-A29-F09',
  title: 'Safe image and avatar columns',
  description:
    'Image sources are checked against a policy before any element is created, so blocked sources make no request.',
  expectedBehavior:
    'Only allowed sources create an image. Others show an aria-hidden placeholder and keep the text name. SVG data URIs are rejected even when data URIs are allowed.',
  controls: [
    {
      name: 'hosts',
      label: 'Allowed hosts',
      type: 'text',
      default: 'cdn.example.org',
    },
    {
      name: 'data',
      label: 'Allow raster data URIs',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'consent',
      label: 'Block remote images until consent',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'granted',
      label: 'Consent granted',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Method', name: 'renderGridImage' },
    { kind: 'Method', name: 'inspectGridImageSource' },
    { kind: 'Property', name: 'imagePolicy.allowedHosts' },
    { kind: 'Property', name: 'imagePolicy.allowDataUris' },
    { kind: 'Property', name: 'imagePolicy.blockRemoteUntilConsent' },
    { kind: 'Property', name: 'imagePolicy.referrerPolicy' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Avatars';
    const head = table.createTHead().insertRow();
    for (const label of ['Avatar', 'Name']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Image element log');
    const hosts = String(values.hosts)
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);
    let created = 0;
    for (const person of people) {
      const row = body.insertRow();
      const cell = row.insertCell();
      const image = renderGridImage(cell, person.src, {
        alt: person.name,
        hasConsent: () => values.granted === true,
        imagePolicy: {
          ...(hosts.length && { allowedHosts: hosts }),
          allowDataUris: values.data === true,
          blockRemoteUntilConsent: values.consent === true,
        },
        onImageBlocked(event) {
          const item = doc.createElement('li');
          item.textContent = `${person.name} · blocked · ${event.reason}`;
          log.append(item);
        },
      });
      if (image) {
        created++;
        // The demo never fetches remote hosts: the log records which elements exist.
        image.removeAttribute('src');
        const item = doc.createElement('li');
        item.textContent = `${person.name} · image element created`;
        log.append(item);
      }
      row.insertCell().textContent = person.name;
    }
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = `${created} of ${people.length} images created`;
    host.append(table, status, log);
  },
} satisfies Example;
