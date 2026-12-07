import { createGrid, renderGridLink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Destination {
  id: number;
  label: string;
  url: string;
}

const source = `renderGridLink(cell, row.url, row.label, {
  linkPolicy: { target: '_blank', showHost: true, confirmExternal: true },
});`;
export default {
  featureId: 'GRID-A29-F08',
  title: 'External link privacy and confirmation',
  description: 'Inspect the real destination before leaving the page.',
  expectedBehavior:
    'External links hide the referrer, prevent opener access, and optionally ask for confirmation.',
  controls: [],
  api: [
    { kind: 'Property', name: 'linkPolicy', type: 'GridExternalLinkPolicy' },
    { kind: 'Property', name: 'onExternalLinkActivate' },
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
    let linkTarget: '_blank' | '_self' = '_blank';
    let showHost = true;
    let confirmExternal = true;
    let rel = 'nofollow';
    const grid = createGrid<Destination>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: [
        { id: 1, label: 'Partner portal', url: 'https://bücher.example/' },
        { id: 2, label: 'Help center', url: 'https://example.org/' },
        { id: 3, label: 'Grid docs', url: new URL('./', doc.baseURI).href },
      ],
      columns: [
        { id: 'label', field: 'label', header: 'Destination' },
        { id: 'url', field: 'url', header: 'Address' },
      ],
    });
    const demo = mountGridDemo<Destination>(target, {
      grid,
      label: 'Review destinations',
      height: 240,
      selection: 'none',
      editable: [],
      hideStatus: true,
      renderCell(host, row, columnId) {
        if (columnId !== 'label') return false;
        renderGridLink(host, row.url, row.label, {
          linkPolicy: {
            target: linkTarget,
            showHost,
            confirmExternal,
            rel,
          },
        });
        return true;
      },
    });
    demo.select(
      'Link target',
      [
        ['_blank', 'New tab'],
        ['_self', 'Same tab'],
      ],
      (value) => {
        linkTarget = value === '_self' ? '_self' : '_blank';
        demo.refresh();
      },
      linkTarget,
    );
    demo.toggle('Show destination host', true, (on) => {
      showHost = on;
      demo.refresh();
    });
    demo.toggle('Confirm external links', true, (on) => {
      confirmExternal = on;
      demo.refresh();
    });
    const relInput = demo.input('Extra rel tokens', {}, (value) => {
      rel = value;
      demo.refresh();
    });
    relInput.value = rel;
  },
} satisfies Example;
