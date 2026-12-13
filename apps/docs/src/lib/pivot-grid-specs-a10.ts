import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA10: Record<string, PivotSpec> = {
  'PIVO-A10-F01': [
    'Get and Set Full Report State',
    'Capture writes the pretty-printed state into the viewer. Randomize scrambles the layout. Restore brings back the captured report exactly: the layout, filters, sorts, expansion, formats and column widths all return. If the viewer text was edited, Restore applies the edited JSON instead.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        'Change layout': (el: any) => {
          el.rows = ['category'];
        },
        'Capture state': (el: any) => {
          (window as any).__s = JSON.stringify(el.getState());
        },
        'Restore state': (el: any) => {
          el.setState(JSON.parse((window as any).__s));
        },
        'Resize a column': (el: any) => {
          el.setColumnWidth('North', 240);
        },
      },
      events: ['war-state-restored'],
      state: (el) => JSON.stringify(el.getState()).slice(0, 150),
    },
  ],
  'PIVO-A10-F02': [
    'Versioned State Envelope',
    'With the envelope on, the output contains schemaVersion, component, createdAt, appTag and a payload. With the envelope off, only the bare payload is shown. Changing the app tag updates the next capture.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20, stateAppTag: 'demo' },
      },
      actions: {
        'Get envelope': (el: any) => {
          (window as any).__e = el.getState({ envelope: true });
        },
        'Load envelope': (el: any) => {
          el.setState((window as any).__e ?? el.getState({ envelope: true }));
        },
        'Load foreign envelope': (el: any) => {
          el.setState({
            schemaVersion: 1,
            component: 'Other',
            createdAt: new Date().toISOString(),
            payload: {},
          });
        },
      },
      events: ['war-state-rejected'],
      state: (el) =>
        JSON.stringify(Object.keys(el.getState({ envelope: true }))),
    },
  ],
  'PIVO-A10-F03': [
    'Selective State Slices',
    'Only the checked slices transfer to the right pivot. In replace mode, the checked slices overwrite the target. In merge mode, filters and formats are combined, and the incoming values win on conflict.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        'Only sorts': (el: any) => {
          (window as any).__s = el.getState({ include: ['sorts'] });
        },
        'Sort descending': (el: any) => {
          el.setSortState({
            version: 1,
            fields: { region: { order: 'desc' } },
          });
        },
        'Apply only layout': (el: any) => {
          el.setState(el.getState(), { include: ['layout'] });
        },
        'Both include and exclude': (el: any) => {
          try {
            el.getState({ include: ['sorts'], exclude: ['layout'] });
          } catch (e: any) {
            (window as any).__err = e.message;
          }
        },
      },
      state: (el) =>
        String(
          (window as any).__err ??
            JSON.stringify(Object.keys(el.getState({ include: ['sorts'] }))),
        ),
    },
  ],
  'PIVO-A10-F04': [
    'State Change Events with Reasons',
    "Each user interaction appends a log entry showing a timestamp, the changed slices and the reason (for example, 'fieldMoved' or 'filterApplied'). Rapid changes within the debounce window collapse into a single entry.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        'Change rows': (el: any) => {
          el.rows = ['category'];
        },
        'Programmatic setState': (el: any) => {
          el.setState({
            fields: {
              rows: ['region'],
              columns: ['category'],
              values: el.values,
            },
          });
        },
      },
      events: ['war-state-changed'],
      state: (el) => 'listen to war-state-changed',
    },
  ],
  'PIVO-A10-F05': [
    'Local Storage Auto-Save Adapter',
    'Change the layout, then click Reload Grid: the layout persists. After Clear Persisted, a reload shows the defaults. With autoRestore off, the grid ignores the stored state.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          persistence: {
            adapter: 'localStorage',
            key: 'pivot-demo',
            autoSave: true,
            autoRestore: true,
          },
        },
      },
      actions: {
        'Change rows (auto-saved)': (el: any) => {
          el.rows = ['category'];
        },
        'Clear saved state': (el: any) => {
          el.clearPersistedState();
        },
      },
      events: ['war-persistence-status', 'war-persistence-error'],
      state: (el) =>
        String(localStorage.getItem('pivot-demo') ?? 'nothing saved').slice(
          0,
          120,
        ),
    },
  ],
  'PIVO-A10-F06': [
    'Custom Async Storage Adapter',
    'A status chip moves through idle → saving → saved, or to error. During the initial load, the grid shows a loading overlay until load resolves. When a save fails, the status shows error and a retry is offered.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          persistence: {
            adapter: {
              load: () => undefined,
              save: (k: string, e: any) =>
                new Promise<void>((r) => setTimeout(r, 200)),
              remove: () => undefined,
            },
            autoSave: true,
            key: 'async-demo',
          },
        },
      },
      actions: {
        'Change rows': (el: any) => {
          el.rows = ['category'];
        },
        'Change again': (el: any) => {
          el.rows = ['region'];
        },
      },
      events: ['war-persistence-status'],
      state: (el) => el.getPersistenceStatus(),
    },
  ],
  'PIVO-A10-F07': [
    'URL State Serialization',
    'Changing the pivot updates the simulated address bar. Opening the copied link in a new frame reproduces the report. In push mode, the simulated Back button steps through previous report states.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          urlSync: {
            enabled: true,
            paramName: 'pivot',
            mode: 'query',
            historyMode: 'replace',
          },
        },
      },
      actions: {
        'Change rows': (el: any) => {
          el.rows = ['category'];
        },
        'Read URL param': (el: any) => {
          (window as any).__u = el.toUrlParam();
        },
      },
      state: (el) => String(el.toUrlParam()).slice(0, 80),
    },
  ],
  'PIVO-A10-F08': [
    'Compact URL Encoding and Length Budget',
    'Switching the compression mode changes the length shown on the meter. When the length exceeds maxLength, the lowest-priority slices are dropped and listed in a warning banner. If even the layout alone exceeds the budget, URL sync pauses and a notice appears.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        Minified: (el: any) => {
          (window as any).__u = el.toUrlParam({ compression: 'minify' });
        },
        Uncompressed: (el: any) => {
          (window as any).__u = el.toUrlParam({ compression: 'none' });
        },
        'Tiny budget': (el: any) => {
          (window as any).__u = el.toUrlParam({ maxLength: 120 });
        },
      },
      events: ['war-url-budget-exceeded'],
      state: (el) =>
        String((window as any).__u ?? 'press a button').length + ' chars',
    },
  ],
  'PIVO-A10-F09': [
    'Undo and Redo of Layout Changes',
    'Each change becomes undoable. Undo reverts one step and Redo reapplies it. Making a new change after an undo discards the redo branch. Buttons are disabled when no step is available in that direction.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          history: { enabled: true, limit: 20, shortcuts: true },
        },
      },
      actions: {
        'Rows: category': (el: any) => {
          el.rows = ['category'];
        },
        'Rows: region and category': (el: any) => {
          el.rows = ['region', 'category'];
        },
        Undo: (el: any) => {
          el.undo();
        },
        Redo: (el: any) => {
          el.redo();
        },
      },
      events: ['war-history-changed'],
      state: (el) => el.canUndo() + ' / ' + el.canRedo(),
    },
  ],
  'PIVO-A10-F10': [
    'History Limits, Grouping and Transactions',
    'The macro appears as one labeled history entry. With Rollback Mid-Macro enabled, the grid returns to its pre-macro state and no entry is added. Exceeding the limit drops the oldest entries. Rapid width resizes within the group window merge into one entry.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          history: { enabled: true, limit: 3, groupWindowMs: 0 },
        },
      },
      actions: {
        Transaction: (el: any) => {
          el.beginTransaction('Both');
          el.rows = ['category'];
          el.columns = [];
          el.commitTransaction();
        },
        Rollback: (el: any) => {
          el.beginTransaction('Oops');
          el.rows = ['category'];
          el.rollbackTransaction();
        },
        'Four changes (limit 3)': (el: any) => {
          for (const r of ['category', 'region', 'category', 'region']) {
            el.rows = [r];
            el.flushState();
          }
        },
        'Clear history': (el: any) => {
          el.clearHistory();
        },
      },
      events: ['war-history-changed'],
      state: (el) => JSON.stringify(el.getHistory().map((h: any) => h.label)),
    },
  ],
  'PIVO-A10-F11': [
    'History Keyboard Shortcuts and History Panel',
    "Ctrl/Cmd+Z undoes; Ctrl+Y or Cmd+Shift+Z redoes. Clicking or pressing Enter on a panel entry jumps to that state. Entries after the current position appear in a 'future' style.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          history: { enabled: true, shortcuts: true, panel: true },
        },
      },
      actions: {
        'Three changes': (el: any) => {
          for (const r of ['category', 'region', 'category']) {
            el.rows = [r];
            el.flushState();
          }
        },
        'Go to entry 0': (el: any) => {
          el.goToHistoryIndex(0);
        },
      },
      state: (el) => JSON.stringify(el.getHistory().map((h: any) => h.label)),
    },
  ],
  'PIVO-A10-F12': [
    'Named Views: Save, Load, Rename and Delete',
    'Saving adds the view to the picker. Selecting a view applies it. Rename updates the label. Delete removes the view after confirmation. A duplicate name either prompts the user or overwrites the existing view, according to the toggle.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20, views: { picker: true } },
      },
      actions: {
        'Save view Sales': (el: any) => {
          el.saveView('Sales');
        },
        'Change and save view Mix': (el: any) => {
          el.rows = ['category'];
          el.saveView('Mix');
        },
        'Load first view': (el: any) => {
          el.loadView(el.listViews()[0].id);
        },
        'Rename first': (el: any) => {
          el.renameView(el.listViews()[0].id, 'Renamed');
        },
        'Delete active': (el: any) => {
          if (el.getActiveViewId()) el.deleteView(el.getActiveViewId());
        },
      },
      events: ['war-views-changed', 'war-active-view-changed'],
      state: (el) =>
        JSON.stringify(el.listViews().map((v: any) => v.name)) +
        ' active ' +
        (el.getActiveViewId() ?? 'none'),
    },
  ],
  'PIVO-A10-F13': [
    'Default View and Reset',
    "Reload opens the starred view. Reset to 'default view' applies the starred view; reset to 'factory' applies options.initialState. Reset is recorded as one undoable step.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20, history: { enabled: true } },
      },
      actions: {
        'Save and default': (el: any) => {
          el.setDefaultView(el.saveView('Home').id);
        },
        'Change rows': (el: any) => {
          el.rows = ['category'];
        },
        Reset: (el: any) => {
          el.resetState();
        },
        'Delete default': (el: any) => {
          el.deleteView(el.getDefaultViewId());
        },
      },
      state: (el) =>
        el.rows.join(',') + ' default ' + (el.getDefaultViewId() ?? 'none'),
    },
  ],
  'PIVO-A10-F14': [
    'Import and Export Views as Files',
    'Export downloads a bundle file containing an envelope per view. Import shows a preview table of the incoming views with conflict markers. Confirming applies the chosen conflict policy and lists the results.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        'Save two views': (el: any) => {
          el.saveView('One');
          el.saveView('Two');
        },
        'Export bundle': (el: any) => {
          (window as any).__b = JSON.stringify(el.exportViews());
        },
        'Import (rename)': (el: any) => {
          el.importViews(
            (window as any).__b ?? JSON.stringify(el.exportViews()),
            { onConflict: 'rename' },
          );
        },
        'Import (skip)': (el: any) => {
          el.importViews(
            (window as any).__b ?? JSON.stringify(el.exportViews()),
            { onConflict: 'skip' },
          );
        },
      },
      events: ['war-views-imported'],
      state: (el) => JSON.stringify(el.listViews().map((v: any) => v.name)),
    },
  ],
  'PIVO-A10-F15': [
    'Schema Migration Helpers',
    'Dry Run shows the migration chain (for example, v1→v2→v3) and a before/after diff without applying anything. Load applies the migrated state, and stateMigrated reports the steps taken.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        'Load an old envelope': (el: any) => {
          el.setState({
            schemaVersion: 0,
            component: 'WarPivotGrid',
            createdAt: new Date().toISOString(),
            payload: {},
          });
        },
      },
      events: ['war-state-migrated', 'war-state-rejected'],
      state: (el) =>
        'schema ' + (el.getState({ envelope: true }) as any).schemaVersion,
    },
  ],
  'PIVO-A10-F16': [
    'State Validation and Restore Diagnostics',
    'Validate lists each issue with a code, a JSON path and a severity. In strict mode, Apply rejects the whole state. In lenient mode, Apply loads the valid parts and shows a dismissible notice summarizing what was skipped.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20 },
      },
      actions: {
        'Bad slice (lenient)': (el: any) => {
          el.setState({ fields: 'nope', extra: 1 }, { mode: 'lenient' });
        },
        'Bad slice (strict)': (el: any) => {
          (window as any).__r = el.setState(
            { fields: 'nope' },
            { mode: 'strict' },
          ).ok;
        },
        Validate: (el: any) => {
          (window as any).__d = JSON.stringify(el.validateState({ fields: 5 }));
        },
      },
      events: ['war-state-diagnostics'],
      state: (el) =>
        String(
          (window as any).__d ?? (window as any).__r ?? 'try a button',
        ).slice(0, 140),
    },
  ],
  'PIVO-A10-F17': [
    'Stable Member Keys for Expansion and Sort Persistence',
    'After the data is mutated, Restore keeps the same named nodes expanded. Nodes that have been removed are ignored and listed as diagnostics. Level mode expands every node down to level N.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 0,
        stateOptions: {
          stateChangeDebounceMs: 20,
          memberKeyResolver: (m: string) => 'key:' + m,
        },
      },
      actions: {
        'Expand North': (el: any) => {
          el.expandMember(['North'], 'rows');
        },
        'Save expansion': (el: any) => {
          (window as any).__x = el.getExpansionState('paths');
        },
        'Collapse all': (el: any) => {
          el.collapseAll();
        },
        'Restore expansion': (el: any) => {
          el.setExpansionState((window as any).__x);
        },
        'Level mode': (el: any) => {
          el.stateOptions = {
            ...el.stateOptions,
            persistence: { expansionMode: 'level' },
          };
        },
      },
      state: (el) => JSON.stringify(el.getExpansionState()).slice(0, 120),
    },
  ],
  'PIVO-A10-F18': [
    'Dirty State Tracking Against the Active View',
    "Any change marks the view as dirty, shown as a dot plus the text 'modified'. Undoing back to the saved state clears the dirty flag. Switching views while dirty prompts Save / Discard / Cancel when the toggle is on.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: { stateChangeDebounceMs: 20, history: { enabled: true } },
      },
      actions: {
        'Save view': (el: any) => {
          el.saveView('Base');
        },
        'Change rows': (el: any) => {
          el.rows = ['category'];
        },
        Revert: (el: any) => {
          el.revertToActiveView();
        },
      },
      events: ['war-dirty-changed'],
      state: (el) => el.isDirty() + ' ' + JSON.stringify(el.getDirtySlices()),
    },
  ],
  'PIVO-A10-F19': [
    'Cross-Tab State and View Synchronization',
    "In views mode, the new view appears in Frame B's picker. In views+state mode with apply, Frame B mirrors the layout. With prompt, Frame B shows a banner offering to load the external change.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          persistence: {
            adapter: 'localStorage',
            key: 'tabs-demo',
            crossTab: 'views+state',
            onExternalChange: 'apply',
          },
        },
      },
      actions: {
        'Change rows': (el: any) => {
          el.rows = ['category'];
        },
        'Ignore other tabs': (el: any) => {
          el.stateOptions = {
            ...el.stateOptions,
            persistence: {
              ...el.stateOptions.persistence,
              onExternalChange: 'ignore',
            },
          };
        },
      },
      events: ['war-external-state-change'],
      state: (el) => 'open this page in a second tab',
    },
  ],
  'PIVO-A10-F20': [
    'Safe Loading of Untrusted State',
    'Each malicious payload is rejected or neutralized and reported with a reason code. Captions render HTML as text. The page never executes injected content.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          persistence: { security: { maxBytes: 4000, maxDepth: 8 } },
        },
      },
      actions: {
        'Forbidden keys': (el: any) => {
          (window as any).__r = JSON.stringify(
            el
              .setState('{"fields":{"rows":["region"],"__proto__":{"x":1}}}')
              .diagnostics.map((d: any) => d.code),
          );
        },
        'Too large': (el: any) => {
          (window as any).__r = el.setState(
            JSON.stringify({ fields: { rows: ['x'.repeat(5000)] } }),
          ).code;
        },
        'Too deep': (el: any) => {
          (window as any).__r = el.setState(
            '{"a":{"a":{"a":{"a":{"a":{"a":{"a":{"a":{"a":1}}}}}}}}}',
          ).code;
        },
        'Markup stays text': (el: any) => {
          el.setState({
            fields: {
              rows: ['region'],
              columns: [],
              values: [
                { field: 'revenue', aggregate: 'sum', caption: '<b>bold</b>' },
              ],
            },
          });
        },
      },
      events: ['war-state-rejected'],
      state: (el) => String((window as any).__r ?? 'try a button'),
    },
  ],
  'PIVO-A10-F21': [
    'Human-Readable State Summary for Reports',
    'The summary updates live as the pivot changes. Changing the locale translates labels and number/date formats, and Arabic renders right-to-left. Print Preview includes the summary in the header.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        stateOptions: {
          stateChangeDebounceMs: 20,
          reporting: { showStateSummary: true, summaryPosition: 'top' },
        },
      },
      actions: {
        'Sort region': (el: any) => {
          el.setSortState({
            version: 1,
            fields: { region: { order: 'desc' } },
          });
        },
        'Filter North': (el: any) => {
          el.applyMemberFilter('region', {
            type: 'include',
            values: ['North'],
          });
        },
        Structured: (el: any) => {
          (window as any).__s = JSON.stringify(el.describeState());
        },
        Short: (el: any) => {
          (window as any).__s = JSON.stringify(
            el.describeState(undefined, { verbosity: 'short', maxItems: 1 }),
          );
        },
      },
      state: (el) =>
        String((window as any).__s ?? JSON.stringify(el.describeState())).slice(
          0,
          160,
        ),
    },
  ],
};
