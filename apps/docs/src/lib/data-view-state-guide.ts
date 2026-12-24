/** The reference notes of saved state and export on the war-data-view docs page. Backticks mark code. */
export interface GuideSection {
  title: string;
  notes: readonly string[];
  code?: string;
}

export const STATE_GUIDE: readonly GuideSection[] = [
  {
    title: 'State: getState and setState',
    notes: [
      '`WarDataViewState`: `v` and `schemaVersion` (1); `layout` (`layout`, `density`, `columns`: order, `width`, `hidden`); `sort` (`field`, `direction`); `filters` (`search`, `facets`, `expression`); `grouping` (`groupBy`, `collapsed`, `expanded`); `page` (`page`, `pageSize`); `selection` (`keys`, never row indexes); `scroll` (`anchorKey`, `anchorOffset`, `index`, `scrollTop`, `followingKeys`, `focusKey`).',
      'A partial object changes only the slices it holds; a slice that is there replaces that part of the view. Unknown properties are ignored.',
      '`include` and `exclude` choose slices; `stateOptions.slices` sets the default list. With `strictSlices`, passing both, or an unknown name, throws.',
      'Events: `war-state-change` (`state`, `changed`; off with `emitChange: false`) and `war-state-restored` (`state`, `slices`, `missingKeys`).',
    ],
    code: `view.stateOptions = {};
const saved = view.getState({ exclude: ['scroll'] });
view.setState(saved, { include: ['sort', 'filters'] });`,
  },
  {
    title: 'Persistence',
    notes: [
      'Read before the first draw (web storage) or right after it (an adapter); written `debounceMs` (250) after a change; a write still waiting is made when the view leaves the page. The first draw writes nothing.',
      'Stored under `war-data-view-state:<key>` as `{ version, key, state }`. By default: layout, sort, filters, grouping and selection.',
      'Two tabs with one key: the last write wins. The view does not follow `storage` events; an app that wants to can listen and call `setState`.',
      'Privacy: the search text, filter values and selected keys are stored in clear text. Use `include` to leave a slice out and `clearPersistedState()` to remove it.',
      'Versions: `migrate(old, fromVersion)` runs only when the stored version differs from `version` (a newer one too); step through versions inside it. Without a usable result, `onIncompatible` is `reset` (default) or `keep-compatible`.',
    ],
    code: `persistence: {
  version: 3,
  migrate(old, from) {
    let state = old;
    if (from < 2) state = renameColumn(state, 'cust', 'customer');
    if (from < 3) state = { ...state, grouping: undefined };
    return state;
  },
}`,
  },
  {
    title: 'Store adapters',
    notes: [
      '`load(key)`, `save(key, state)`, `remove(key)`; each may answer a Promise. One write runs at a time and the latest state wins. What the user changes while `load` is slow is kept and saved, unless `overwriteOnLoad`. `loadTimeoutMs` gives up; failures raise `war-persist-error`.',
    ],
    code: `const restStore = {
  load: async (key) => {
    const answer = await fetch('/views/' + key);
    return answer.status === 404 ? null : answer.json();
  },
  save: async (key, state) => {
    const answer = await fetch('/views/' + key, { method: 'PUT', body: JSON.stringify(state) });
    if (!answer.ok) throw new Error('save failed: ' + answer.status);
  },
  remove: async (key) => void (await fetch('/views/' + key, { method: 'DELETE' })),
};

const open = new Promise((done, fail) => {
  const request = indexedDB.open('views', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('state');
  request.onsuccess = () => done(request.result);
  request.onerror = () => fail(request.error);
});
const run = async (mode, act) => {
  const db = await open;
  return new Promise((done, fail) => {
    const request = act(db.transaction('state', mode).objectStore('state'));
    request.onsuccess = () => done(request.result);
    request.onerror = () => fail(request.error);
  });
};
const indexedStore = {
  load: (key) => run('readonly', (store) => store.get(key)),
  save: (key, state) => run('readwrite', (store) => store.put(state, key)),
  remove: (key) => run('readwrite', (store) => store.delete(key)),
};`,
  },
  {
    title: 'URL, deep links and share links',
    notes: [
      '`persistence: { storage: "url" }`. Format `state` (default) writes one `dv.state` JSON parameter; `params` writes `dv.sort=price.desc,name.asc`, `dv.q`, `dv.expr`, `dv.group`, `dv.page`, `dv.size`, `dv.layout`, `dv.density`, `dv.cols`, `dv.f.<facet>`. Other parameters stay.',
      '`replace` keeps one history entry; `push` lets Back undo a change, and changes closer than `debounceMs` (500) share an entry. A router that owns the address can use `encode`, `decode` and `war-url-state-change`.',
      'Deep link: `getItemLink(key)` sets `?item=<key>`, and `stateOptions.deepLink` opens it on load. `revealItem` clears nothing by itself: it finds the row (through `paging.resolveKey` if not loaded), opens its group, scrolls, then highlights, selects or focuses it, or raises `war-item-not-found`.',
      'Share link: `j.` or `z.` (deflate-raw) followed by base64url JSON in `?view=`; `v` inside is the format version. At most 8000 characters.',
      'Scroll anchor: the first visible row and its distance from the top; if it is gone, the first of the ten rows that followed it, else the same index. Focus returns only with `restoreOptions.restoreFocus`, which an app should set for user navigation only.',
    ],
  },
  {
    title: 'Untrusted state',
    notes: [
      'Links and the URL are checked in this order: version, prototype keys removed, slice shapes, layout and density names, facets and filter expression (`allowedColumns`, `maxFilterDepth` 20, `maxFilterNodes` 1000), columns, sort and grouping, `maxPageSize`, `maxSearchLength` (500), `strict`, then your `validate`. `war-state-rejected` lists the reasons.',
      'Stored state and saved views are trusted: only the column rules apply to them. Validate in your adapter if the store can be written by someone else. Check permissions on the server; a view rule is not access control.',
    ],
  },
  {
    title: 'CSV and JSON',
    notes: [
      '`csvOptions`: `delimiter` (`,`), `lineEnding` (`CRLF`), `bom`, `quoteAll`, `escapeFormulas`, `fileName`. A cell with the delimiter, a quote or a line break is quoted and its quotes doubled.',
      'Formula guard (on by default): text starting with `=`, `+`, `-`, `@`, tab or return gets a leading quote mark, because a spreadsheet would run it.',
      'JSON: `shape` `array` is a list of rows; `grouped` is `{ group: rows }` for the `groupBy` of the export call (`{ all: rows }` without one). `includeMeta` gives `{ meta: { count, exportedAt, columns, state, groupCounts }, data }`. Numbers and booleans keep their type; dates are ISO text or, with `epoch`, milliseconds; BigInt is text; a circular reference is `"[Circular]"` with a warning.',
    ],
  },
  {
    title: 'Scope, columns and values',
    notes: [
      '`scope`: `page` (the rows on screen), `view` (default: what passes search and filters, in the current sort), `selection`, `all` (the data, sorted unless `ignoreSort`). `columns`: `visible` (default, in layout order), `all`, or a list of fields. `values`: `formatted` (default) or `raw`. Grouping does not add rows except in grouped JSON and outlined XLSX.',
      '`scope: "all"` sees only loaded rows; for a remote source use `exportDataAsync` with `source`.',
      'Per column: `exportHeader`, `exportValue(row, ctx)`, `exportable`, `exportFormats`. `ctx` is `{ column, format, values }`. Value order: `columnMap[field].value`, `exportValue`, formatted text, the field. Asynchronous values are not supported.',
    ],
  },
  {
    title: 'Clipboard',
    notes: [
      'Plain text: tab between cells, line feed between rows; a cell with a tab or line break is quoted. HTML: a `<table>` with `thead` and `tbody`.',
      'The async Clipboard API is used; where it is missing or refused, the `copy` command. A browser needs a user gesture; `requireGesture` rejects without one.',
      'With `stateOptions.clipboard` set, Ctrl/Cmd+C works with focus in the view and a selection; inputs and selected text keep the browser\'s copy. `shortcut: false` turns it off.',
    ],
  },
];
