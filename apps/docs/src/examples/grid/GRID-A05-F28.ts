import { projectionToOData, TranslationError } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const options = projectionToOData({ selectFields: ["total"], keyFields: ["id"], allowedFields, allowedRelations: ["customer"], expandRelations: [{ path: "customer", select: ["name"] }] });`;

export default {
  featureId: 'GRID-A05-F28',
  title: 'Related-field projection and expansion',
  description:
    'Select and bounded expand options are mapped to OData, and forbidden relations are rejected before any request.',
  expectedBehavior:
    'The request selects allowed fields and only the requested relation fields. A forbidden relation shows its path.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'projectionToOData',
      description:
        'Maps selectFields and expandRelations to $select and $expand.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    let customer = false;
    let nested = false;
    let forbidden = false;
    const query = demo.code('Query options');
    const status = demo.output('Projection status', '', 'Projection');
    const run = () => {
      const expandRelations = [
        ...(customer ? [{ path: 'customer', select: ['name'] }] : []),
        ...(nested ? [{ path: 'customer/address', select: ['city'] }] : []),
        ...(forbidden ? [{ path: 'payroll', select: ['salary'] }] : []),
      ];
      try {
        const o = projectionToOData({
          selectFields: ['total'],
          keyFields: ['id'],
          allowedFields: ['id', 'total', 'status'],
          allowedRelations: ['customer', 'customer/address'],
          expandRelations,
        });
        query.textContent = Object.entries(o)
          .map(([k, v]) => `${k}=${v}`)
          .join('\n');
        status.value = 'Ready';
      } catch (e) {
        query.textContent = '';
        status.value = e instanceof TranslationError ? e.message : 'error';
      }
    };
    demo.toggle('Select customer name', false, (on) => {
      customer = on;
      run();
    });
    demo.toggle('Add nested relation', false, (on) => {
      nested = on;
      run();
    });
    demo.toggle('Request forbidden relation', false, (on) => {
      forbidden = on;
      run();
    });
    run();
  },
} satisfies Example;
