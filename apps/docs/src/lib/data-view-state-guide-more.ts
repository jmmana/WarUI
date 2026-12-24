/** The rest of the reference notes: files, print, saved views and the bus. */
import type { GuideSection } from './data-view-state-guide.js';

export const STATE_GUIDE_MORE: readonly GuideSection[] = [
  {
    title: 'XLSX and your own formats',
    notes: [
      'One worksheet with inline strings, numbers, booleans and dates, a bold header, `excelFormat` number formats, column widths, a frozen header and outline levels (7 at most). No formulas, merged cells, charts or compression.',
      'A sheet name is cleaned to 31 characters; text is cut at 32,767 and rows at 1,048,575, each with `war-export-warning`; dates before 1900 are written as text.',
      'The writer is downloaded on the first XLSX export. `registerExporter(name, (table) => ({ content, mimeType, extension }))` adds a format.',
    ],
  },
  {
    title: 'Long exports',
    notes: [
      '`exportDataAsync` reads `chunkSize` (1000) rows at a time and lets the page run between parts; JSON and XLSX are then written in slices. Sorting a whole `all` or `selection` scope happens in one step.',
      '`source` is `{ total, fetchForExport({ start, end, signal }) }` and answers the rows of `[start, end)`. `retry` `{ attempts, delayMs }`, `partialOnError`, `signal`, `writable` (CSV). Events: `war-export-progress`, `war-export-error`, `war-export-cancelled`. Change detection in the source (a snapshot token) is up to the source.',
      '`useWorker` writes CSV text in a worker; where one cannot start (no `Worker`, or a content policy without `blob:`) it is written on the page.',
    ],
  },
  {
    title: 'Print',
    notes: [
      '`print({ asTable: true })` builds a table of every row in scope, virtual or not, in a hidden frame: a caption, a repeated head, one body per group, no controls. It prints the frame and removes it after `afterprint`.',
      'Styles: `@page` size from `orientation`, `thead` as a header group, and with `pageBreakOnGroup` a break before each group. Above 10,000 rows `war-print-warning` may cancel. The browser\'s own print command prints the page as it is drawn.',
    ],
  },
  {
    title: 'Saved views and ViewMenu',
    notes: [
      'A view is `{ id, name, state, createdAt, isDefault }`; `savedViews.store` has `load()` and `save(views)`. Names are unique without regard to case; `confirmOverwrite` may refuse a replacement.',
      '"Modified" means the saved slices differ from what they were right after the view was applied.',
      'Give `savedViews.menu` an element and the menu is drawn into it: a menu button with the views and Save, Revert, Rename, Set default and Delete (with confirmation), arrow keys and Escape, and a name field.',
    ],
  },
  {
    title: 'Event bus: topics',
    notes: [
      'Published: `view:stateChanged` `{ state, changed }`, `view:selectionChanged` `{ keys }`, `view:activeItem` `{ key, item, source, position, total, hasNext, hasPrevious }`, `view:dataChanged` and `view:resultCount` `{ count }`, `view:aggregates` `{ groups, filters, filterOrigin, partial, total }`, `view:error` `{ topic, message }`.',
      'Taken: `cmd:setFilter` `{ field, value, origin? }`, `cmd:clearFilter` `{ origin? }`, `cmd:setQuickFilter` text or `{ text }`, `cmd:navigate` `"next"`, `"prev"` or a key, `cmd:reveal` a key or `{ key }`, `cmd:select` keys or `{ keys }`. Anything else raises `view:error`.',
      'No loops: a value is published only when it changes, and the same filter or selection again does nothing. `busChannel: "a"` turns every topic into `a/…`. A view drops its subscriptions when it leaves the page.',
      'Frameworks: `subscribe` returns its own cleanup, so return it from `useEffect`, or call it in `onUnmounted` or `ngOnDestroy`.',
    ],
    code: `const bus = createDataBus();
view.stateOptions = { bus: { bus } };
useEffect(() => bus.subscribe('view:selectionChanged', show), []);`,
  },
  {
    title: 'Search, chart and detail panels',
    notes: [
      'Quick filter: `quickFilter` `{ fields, debounceMs, highlightMatches }`; it is the view\'s search, combines with filters by AND and is part of the `filters` slice. A server list gets it through its usual query.',
      'Cross-filter: ask with `aggregatesRequest` `{ groupBy, measures: [{ field, op }] }`; send `cmd:setFilter` with an `origin`, and read `filterOrigin` to mark the clicked bar. `partial` says the source holds more rows than were added up: aggregate on the server then.',
      'Any chart library: redraw on `view:aggregates`, publish `cmd:setFilter` from its click event.',
      'Master and detail: draw `view:activeItem`, send `cmd:navigate` from the buttons, disable them by `hasNext` and `hasPrevious`, set `aria-controls` to the view, and set `keepFocus` so the grid does not take the focus.',
    ],
    code: `bus.subscribe('view:aggregates', ({ groups }) => chart.draw(groups));
chart.onClick((bar) => bus.publish('cmd:setFilter', { field: 'region', value: bar.group, origin: 'chart' }));`,
  },
  {
    title: 'Across iframes: a postMessage bridge',
    notes: ['The bus stays in one window. Bridge the topics you need and check the origin on both sides.'],
    code: `const PEER = 'https://panel.example.com';
const frame = document.querySelector('iframe');
for (const topic of ['view:activeItem', 'view:selectionChanged'])
  bus.subscribe(topic, (payload) => frame.contentWindow.postMessage({ topic, payload }, PEER));
addEventListener('message', (event) => {
  if (event.origin !== PEER || event.source !== frame.contentWindow) return;
  if (event.data.topic?.startsWith('cmd:')) bus.publish(event.data.topic, event.data.payload);
});`,
  },
];
