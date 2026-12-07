import { createGrid, renderGridLink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Site {
  id: number;
  website: string;
}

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let relative = false;
    let hosts = '';
    let protocols = 'https,http,mailto,tel';
    const list = (text: string) =>
      text
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
    const policy = () => {
      const allowedHosts = list(hosts);
      return {
        allowRelative: relative,
        allowedProtocols: list(protocols),
        ...(allowedHosts.length && { allowedHosts }),
      };
    };

    const grid = createGrid<Site>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: urls.map((website, id) => ({ id, website })),
      columns: [{ id: 'website', field: 'website', header: 'Website' }],
    });
    const demo = mountGridDemo<Site>(target, {
      grid,
      label: 'Website destinations',
      height: 360,
      selection: 'single',
      editable: [],
      hideStatus: true,
      renderCell(host, _row, _columnId, value) {
        renderGridLink(host, String(value), String(value), {
          urlPolicy: policy(),
        });
        return true;
      },
    });
    const count = demo.output('Blocked destinations', '', 'Link policy');
    const log = demo.log('Blocked URL events', 'Blocked URL log');

    const apply = () => {
      log.clear();
      let blocked = 0;
      const probe = doc.createElement('span');
      for (const url of urls) {
        renderGridLink(probe, url, url, {
          urlPolicy: policy(),
          onUrlBlocked(event) {
            blocked++;
            log.add(`${event.value} \u00b7 ${event.reason}`);
          },
        });
      }
      count.value = `${blocked} blocked destinations`;
      demo.refresh();
    };
    demo.toggle('Allow relative URLs', false, (on) => {
      relative = on;
      apply();
    });
    demo.input('Allowed hosts', {}, (value) => {
      hosts = value;
      apply();
    });
    const protocolInput = demo.input('Allowed protocols', {}, (value) => {
      protocols = value;
      apply();
    });
    protocolInput.value = protocols;
    apply();
  },
} satisfies Example;
