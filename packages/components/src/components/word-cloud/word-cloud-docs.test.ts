import { expect, it } from 'vitest';
import {
  chartMessages,
  registerChartLocale,
} from '../chart-kit/chart-messages.js';
import './war-word-cloud.js';
import {
  renderWordCloudSSR,
  warWordCloudActiveRenderer,
  warWordCloudApiSymbols,
  warWordCloudDependencyAudit,
  warWordCloudGenerateCode,
  warWordCloudInkBox,
  warWordCloudMaxFrameGap,
  warWordCloudNetworkAudit,
  warWordCloudOverlaps,
  warWordCloudUseWorker,
} from './word-cloud-docs.js';

const words = [
  { text: 'design', value: 90 },
  { text: 'system', value: 60 },
  { text: 'tokens', value: 40 },
  { text: 'docs', value: 10 },
];

it('WORD-A07-F05 ships localized dictionaries, falls back to English and accepts new locales', () => {
  for (const l of ['es', 'fr', 'de', 'ar', 'ja'])
    expect(chartMessages(l).empty).not.toBe(chartMessages('en').empty);
  expect(chartMessages('fr-CA').retry).toBe('Réessayer');
  expect(chartMessages('xx').empty).toBe('No data');
  registerChartLocale('xx', { empty: 'Nada' });
  expect(chartMessages('xx').empty).toBe('Nada');
});
it('WORD-A07-F08 ink boxes are tighter than em boxes for the same metrics', () => {
  const m = {
    width: 40,
    actualBoundingBoxAscent: 10,
    actualBoundingBoxDescent: 3,
  };
  expect(warWordCloudInkBox(m, 16, 2).height).toBe(17);
  expect(warWordCloudInkBox(m, 16, 2, 'em').height).toBe(20);
});
it('WORD-A08-F06 server SVG is deterministic and escaped', () => {
  const a = renderWordCloudSSR(words, { seed: 3 });
  expect(renderWordCloudSSR(words, { seed: 3 })).toBe(a);
  expect(a).toContain('<text');
  expect(renderWordCloudSSR([{ text: '<b>', value: 5 }])).toContain(
    '&lt;b&gt;',
  );
  expect(a).toContain('role="img"');
});
it('WORD-A08-F09 and F10 explore the manifest and audit dependencies', () => {
  const manifest = {
    modules: [
      {
        declarations: [
          {
            tagName: 'war-word-cloud',
            members: [{ kind: 'field', name: 'seed' }],
            events: [{ name: 'war-select' }],
            cssParts: [{ name: 'svg' }],
          },
        ],
      },
    ],
  };
  expect(warWordCloudApiSymbols(manifest)).toHaveLength(3);
  expect(warWordCloudApiSymbols(manifest, 'seed')).toHaveLength(1);
  expect(
    warWordCloudDependencyAudit({
      dependencies: { lit: '3', '@warlockcode/warui-core': 'workspace:*' },
    }).thirdParty,
  ).toEqual(['lit']);
});
it('WORD-A08-F12 keeps working after adoption into another document', async () => {
  const el = document.createElement(
    'war-word-cloud',
  );
  el.words = words;
  document.body.append(el);
  await el.updateComplete;
  const other = document.implementation.createHTMLDocument('popout');
  other.body.append(other.adoptNode(el));
  el.words = words.slice(0, 2);
  await el.updateComplete;
  expect(el.ownerDocument).toBe(other);
  el.remove();
});
it('WORD-A09-F01 and F02 choose engines by size', () => {
  expect(warWordCloudActiveRenderer('auto', 50)).toBe('svg');
  expect(warWordCloudActiveRenderer('auto', 1000)).toBe('canvas');
  expect(warWordCloudActiveRenderer('svg', 1000)).toBe('svg');
  expect(warWordCloudUseWorker('auto', 1500, true)).toBe(true);
  expect(warWordCloudUseWorker('auto', 1500, false)).toBe(false);
  expect(warWordCloudUseWorker('never', 1500, true)).toBe(false);
  expect(warWordCloudMaxFrameGap([0, 16, 33, 100])).toBe(67);
});
it('WORD-A09-F11 finds overlaps and the real layout has none', () => {
  expect(
    warWordCloudOverlaps([
      { key: 'a', x: 0, y: 0, width: 10, height: 10, placed: true },
      { key: 'b', x: 5, y: 5, width: 10, height: 10, placed: true },
    ]),
  ).toEqual([['a', 'b']]);
  expect(
    warWordCloudOverlaps([
      { key: 'a', x: 0, y: 0, width: 10, height: 10, placed: true },
      { key: 'b', x: 20, y: 0, width: 10, height: 10, placed: false },
    ]),
  ).toEqual([]);
});
it('WORD-A09-F12 generates idiomatic code without defaults and audits the network', async () => {
  const props = { palette: 'categorical', shape: 'circle', searchable: true };
  expect(warWordCloudGenerateCode(props, 'html')).toBe(
    '<war-word-cloud shape="circle" searchable></war-word-cloud>',
  );
  expect(warWordCloudGenerateCode(props, 'react')).toContain(
    'searchable={true}',
  );
  expect(warWordCloudGenerateCode(props, 'vue')).toContain(
    ':searchable="true"',
  );
  expect(warWordCloudGenerateCode(props, 'blazor')).toContain(
    'Searchable="@true"',
  );
  const scope = { fetch: () => Promise.resolve() };
  expect(
    (await warWordCloudNetworkAudit(scope, () => undefined)).requests,
  ).toBe(0);
  expect(
    (await warWordCloudNetworkAudit(scope, () => scope.fetch())).requests,
  ).toBe(1);
});
