import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  check,
  choice,
  report,
  scaled,
  timeline,
  titles,
  watch,
} from './timeline-example.js';

export const f02 = timeline({
  id: 'TIMEL-A06-F02',
  title: 'Data export to CSV and iCal',
  expected: 'The text of the chosen format appears.',
  controls: [choice('format', 'Format', 'ics', ['csv', 'ics', 'json'])],
  setup(c) {
    const out = c.panel('Export');
    c.button('exportData()', () => {
      out.textContent = c.element
        .exportData(c.values.format as 'csv')
        .slice(0, 400);
    });
  },
});

export const f03 = timeline({
  id: 'TIMEL-A06-F03',
  title: 'Data table and text alternative',
  expected: 'The same events as a table with a written summary.',
  controls: [
    check('table', 'Data table', true),
    check('summary', 'Summary text', true),
  ],
  from: (v) => ({ dataTable: v.table, textAlternative: v.summary }),
});

export const f04 = timeline({
  id: 'TIMEL-A06-F04',
  title: 'Print layout',
  expected: 'The preview unclips the list and hides controls.',
  props: { height: 160, toolbar: true },
  controls: [check('print', 'Print preview', true)],
  from: (v) => ({ printPreview: v.print }),
});

export const f05 = timeline({
  id: 'TIMEL-A06-F05',
  title: 'Share a view as a link',
  expected: 'Save the view, change it, then restore it from the text.',
  props: { ...scaled, toolbar: true },
  setup(c) {
    let saved = '';
    const out = c.panel('Link');
    c.button('Save view', () => {
      saved = c.element.getViewState();
      out.textContent = `?view=${saved}`;
    });
    c.button('Change view', () => {
      c.element.zoomTo(3);
      c.element.search = 'beta';
    });
    c.button('Restore', () => c.element.setViewState(saved));
  },
});

export const f06 = timeline({
  id: 'TIMEL-A06-F06',
  title: 'Embed in dashboards and pages',
  expected: 'embedded with a fixed height is a read-only widget.',
  controls: [
    check('embedded', 'Embedded', true),
    choice('height', 'Height', '160', ['160', '280']),
  ],
  from: (v) => ({
    embedded: v.embedded,
    height: Number(v.height),
    selectable: !v.embedded,
    variant: 'compact',
  }),
});

export const f07 = timeline({
  id: 'TIMEL-A06-F07',
  title: 'Calendar and project tool import',
  expected: 'iCalendar and CSV text become events.',
  props: { events: [] },
  controls: [choice('kind', 'File', 'ics', ['ics', 'csv'])],
  setup(c) {
    const samples = {
      ics: 'BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:1\nSUMMARY:Imported meeting\nDTSTART:20260310T150000Z\nDTEND:20260310T160000Z\nEND:VEVENT\nEND:VCALENDAR',
      csv: 'id,title,start,end\n1,Imported task,2026-03-01,2026-03-12\n2,"Second, quoted",2026-04-01,',
    };
    const out = c.panel('File');
    const text = samples[c.values.kind as 'ics'];
    out.textContent = text;
    c.button('importFile()', () => c.element.importFile(text));
  },
});

export const f08 = timeline({
  id: 'TIMEL-A06-F08',
  title: 'Events and imperative API',
  expected: 'select, move and zoomTo emit their events.',
  props: scaled,
  setup(c) {
    c.button('select()', () => c.element.select('beta'));
    c.button('move()', () => c.element.move('beta', 7 * 86_400_000));
    c.button('zoomTo(2)', () => c.element.zoomTo(2));
    report(c, 'war-select', 'war-change', 'war-zoom-change');
  },
});

export const f09 = timeline({
  id: 'TIMEL-A06-F09',
  title: 'Analytics-free usage hooks',
  expected: 'war-interaction tells your code; nothing is sent anywhere.',
  setup(c) {
    report(c, 'war-interaction');
    c.button('Click beta', () => c.element.select('beta'));
    watch(c, 'getStats()', () => JSON.stringify(c.element.getStats()));
  },
});

export const f10 = timeline({
  id: 'TIMEL-A06-F10',
  title: 'Live updates from the server',
  expected: 'applyChanges adds, edits and removes in one step.',
  setup(c) {
    let n = 0;
    c.button('applyChanges()', () =>
      c.element.applyChanges({
        add: [{ id: `s${++n}`, title: `Server ${n}`, start: '2026-06-01' }],
        update: [{ id: 'beta', title: `Beta rev ${n}` }],
        remove: ['design'],
      }),
    );
    watch(c, 'Titles', () => titles(c.element));
  },
});

export const f11 = timeline({
  id: 'TIMEL-A06-F11',
  title: 'Notifications and reminders',
  expected: 'A reminder fires once when its time arrives.',
  controls: [choice('before', 'Minutes before', '10', ['0', '10'])],
  setup(c) {
    report(c, 'war-reminder');
    const start = Date.now() + 60_000;
    c.element.now = undefined;
    c.element.events = [{ id: 'call', title: 'Call', start }];
    c.element.reminders = [{ id: 'call', before: Number(c.values.before) }];
    cleanupOnRemoval(c.target, () => (c.element.reminders = []));
  },
});

export const f12 = timeline({
  id: 'TIMEL-A06-F12',
  title: 'Testing and debugging helpers',
  expected: 'getState, eventLog and data-testid describe the element.',
  setup(c) {
    c.button('select()', () => c.element.select('launch'));
    watch(
      c,
      'State',
      () =>
        `${JSON.stringify(c.element.getState())}\nlog: ${c.element.eventLog.map((e) => e.type).join(', ')}`,
    );
  },
});

export const f01 = timeline({
  id: 'TIMEL-A06-F01',
  title: 'Image and PDF export',
  expected:
    'exportImage() gives an SVG to download; Print saves it as PDF from the browser dialog.',
  setup(c) {
    const out = c.panel('Image');
    const doc = out.ownerDocument;
    const url = () =>
      `data:image/svg+xml,${encodeURIComponent(c.element.exportImage(640))}`;
    c.button('Export image', () => {
      const image = doc.createElement('img');
      image.src = url();
      image.alt = c.element.describe();
      image.style.maxWidth = '100%';
      const link = doc.createElement('a');
      link.href = url();
      link.download = 'timeline.svg';
      link.textContent = 'Download SVG';
      out.replaceChildren(image, link);
    });
    c.button('Print or save as PDF', () => {
      const frame = doc.createElement('iframe');
      frame.title = 'Timeline to print';
      frame.srcdoc = c.element.exportImage(640);
      frame.addEventListener('load', () => frame.contentWindow?.print());
      out.replaceChildren(frame);
    });
  },
});
