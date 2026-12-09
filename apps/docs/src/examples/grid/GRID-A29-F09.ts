import { createGrid, renderGridImage } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Avatar {
  id: number;
  name: string;
  src: string;
}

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let hosts = 'cdn.example.org';
    let allowData = false;
    let consent = false;
    let granted = false;
    const policy = () => {
      const allowedHosts = hosts
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean);
      return {
        ...(allowedHosts.length && { allowedHosts }),
        allowDataUris: allowData,
        blockRemoteUntilConsent: consent,
      };
    };

    const grid = createGrid<Avatar>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: people.map((person, id) => ({ id, ...person })),
      columns: [
        { id: 'src', field: 'src', header: 'Avatar', width: 120 },
        { id: 'name', field: 'name', header: 'Name', width: 260 },
      ],
    });
    const demo = mountGridDemo<Avatar>(target, {
      grid,
      label: 'Avatars',
      height: 320,
      selection: 'single',
      editable: [],
      hideStatus: true,
      renderCell(host, row, columnId) {
        if (columnId !== 'src') return false;
        const image = renderGridImage(host, row.src, {
          alt: row.name,
          hasConsent: () => granted,
          imagePolicy: policy(),
        });
        // The demo never fetches remote hosts: the element exists without a source.
        image?.removeAttribute('src');
        return true;
      },
    });
    const status = demo.output('Image status', '', 'Image policy');
    const log = demo.log('Image element log', 'Image log');

    const apply = () => {
      log.clear();
      let created = 0;
      const probe = doc.createElement('span');
      for (const person of people) {
        const image = renderGridImage(probe, person.src, {
          alt: person.name,
          hasConsent: () => granted,
          imagePolicy: policy(),
          onImageBlocked(event) {
            log.add(`${person.name} \u00b7 blocked \u00b7 ${event.reason}`);
          },
        });
        if (image) {
          created++;
          log.add(`${person.name} \u00b7 image element created`);
        }
      }
      status.value = `${created} of ${people.length} images created`;
      demo.refresh();
    };
    const hostInput = demo.input('Allowed hosts', {}, (value) => {
      hosts = value;
      apply();
    });
    hostInput.value = hosts;
    demo.toggle('Allow raster data URIs', false, (on) => {
      allowData = on;
      apply();
    });
    demo.toggle('Block remote images until consent', false, (on) => {
      consent = on;
      apply();
    });
    demo.toggle('Consent granted', false, (on) => {
      granted = on;
      apply();
    });
    apply();
  },
} satisfies Example;
