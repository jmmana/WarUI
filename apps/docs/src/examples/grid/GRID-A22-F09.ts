import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f09.js';
import code from './_element/a22-f09.ts?raw';

export default {
  featureId: 'GRID-A22-F09',
  title: 'Toolbar export menu',
  description:
    'An export button writes CSV, TSV, JSON or XLSX files, or copies the rows.',
  expectedBehavior:
    'Export lists the formats and the scope. Selected rows can be chosen only when rows are selected. The file holds the rows and columns in scope.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'toolbar.export',
      description:
        'true, or formats, fileName, scope, columns, includeHeaders, useRawValues, onBeforeExport and onAfterExport.',
    },
    {
      kind: 'Method',
      name: 'exportData',
      description: 'exportData(format, options) resolves false when cancelled.',
    },
    {
      kind: 'Event',
      name: 'war-export',
      description: 'format, fileName and rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
