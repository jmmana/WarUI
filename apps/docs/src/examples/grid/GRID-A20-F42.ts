import {
  DroppedFeaturesError,
  scanXlsxDropped,
  zipStore,
  type DroppedFeature,
  type DroppedReport,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const items = scanXlsxDropped(await file.arrayBuffer());
const report = grid.reportDroppedFeatures('import', items, { failOnDrop: true });
grid.on('featuresDropped', (event) => show(event.groups));`;

const workbook = () =>
  zipStore({
    'xl/workbook.xml':
      '<workbook><sheets><sheet name="Sales" sheetId="1" r:id="rId1"/><sheet name="Summary" sheetId="2" r:id="rId2"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':
      '<worksheet><sheetData/><conditionalFormatting/></worksheet>',
    'xl/worksheets/sheet2.xml': '<worksheet><sheetData/></worksheet>',
    'xl/charts/chart1.xml': '<chart/>',
    'xl/charts/chart2.xml': '<chart/>',
    'xl/pivotTables/pivotTable1.xml': '<pivot/>',
    'xl/vbaProject.bin': 'macro',
  });

export default {
  featureId: 'GRID-A20-F42',
  title: 'Dropped-features report for import and export',
  description:
    'Importing a workbook lists the charts, pivot tables, macros and other features that were not carried over, with sheet and reason.',
  expectedBehavior:
    'The report lists each dropped item and its count is announced; with fail-on-drop the import stops and the rows stay unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'scanXlsxDropped',
      description: 'Lists unsupported parts of an .xlsx file.',
    },
    {
      kind: 'Method',
      name: 'grid.reportDroppedFeatures',
      description: 'Groups, logs, emits and returns the report.',
    },
    {
      kind: 'Event',
      name: 'featuresDropped',
      description: 'Fired with the grouped report.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    let show = true;
    let fail = false;
    const result = demo.output(
      'Import result',
      'Nothing imported yet',
      'Import',
    );
    const report = demo.box('Dropped features');
    const heading = document.createElement('h3');
    heading.textContent = 'Dropped features';
    heading.style.margin = '0 0 4px';
    const list = document.createElement('ul');
    report.append(heading, list);
    const log = demo.log('Dropped event log');
    const render = (data: DroppedReport) => {
      list.replaceChildren(
        ...data.items.map((item: DroppedFeature) => {
          const li = document.createElement('li');
          li.textContent = `${item.feature} in ${item.location}: ${item.reason}`;
          return li;
        }),
      );
      heading.textContent = `Dropped features (${data.total})`;
    };
    grid.on('featuresDropped', (event) => {
      log.add(`featuresDropped ${event.total}`);
      if (show) render(event);
      else list.replaceChildren();
    });
    demo.toggle('Show report', true, (on) => {
      show = on;
    });
    demo.toggle('Fail on drop', false, (on) => {
      fail = on;
    });
    demo.button('Import sample workbook', () => {
      const before = grid.getRowCount();
      try {
        const items = scanXlsxDropped(workbook());
        const data = grid.reportDroppedFeatures('import', items, {
          failOnDrop: fail,
          warn: false,
        });
        result.value = `Imported with ${data.total} dropped items. ${data.summary}`;
      } catch (error) {
        if (!(error instanceof DroppedFeaturesError)) throw error;
        result.value = `Import stopped: ${error.report.total} dropped items. Rows unchanged (${before}).`;
      }
    });
    demo.button('Import clean workbook', () => {
      const data = grid.reportDroppedFeatures('import', [], { warn: false });
      result.value = `Imported. ${data.summary}`;
    });
  },
} satisfies Example;
