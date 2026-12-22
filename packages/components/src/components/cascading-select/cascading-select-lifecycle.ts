import type { PropertyValues } from 'lit';
import { cascadingSelectBuildTree, type CascadingNode } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { getConfig, syncFromValue } from './cascading-select-state.js';
import { syncForm } from './cascading-select-form.js';
import { featureModule } from '../../base/features.js';
import type * as Popup from './features/popup.js';
import { afterOpenChange } from './cascading-select-popup.js';
import './cascading-select-theme.js';
import './cascading-select-render.js';

/** Rebuilds the option tree and re-resolves the path and active node. */
function rebuildTree(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  const before = new Set(internals.tree.nodes.keys());
  internals.tree = cascadingSelectBuildTree(host.options, getConfig(host));
  internals.index = undefined;
  internals.path = internals.path
    .map((n) => internals.tree.nodes.get(n.key))
    .filter((n): n is CascadingNode => Boolean(n));
  if (internals.active) internals.active = internals.tree.nodes.get(internals.active.key);
  if (internals.tree.problems.length > 0 && before.size !== internals.tree.size)
    host.emit('dataerror', { problems: internals.tree.problems });
  else if (internals.tree.problems.length > 0)
    host.emit('dataerror', { problems: internals.tree.problems });
}

/** Executes willUpdate for WarCascadingSelect. */
export function willUpdate(host: CascadingSelectHost, changed: PropertyValues): void {
  const internals = getCascadingSelectInternals(host);
  const configKeys = [
    'options',
    'fieldNames',
    'labelField',
    'valueField',
    'childrenField',
    'idField',
    'parentField',
    'rootValue',
    'groupBy',
    'selectableLevels',
    'leafOnly',
    'isLeaf',
    'visibleWhen',
    'context',
    'sort',
    'numericSort',
    'locale',
    'labelLocale',
  ];
  const rebuilt = configKeys.some((key) => changed.has(key));
  if (rebuilt) rebuildTree(host);
  if (
    changed.has('value') ||
    rebuilt ||
    changed.has('valueMode') ||
    changed.has('multiple')
  )
    syncFromValue(host);
  if (changed.has('open'))
    afterOpenChange(host, changed.get('open') as boolean | undefined);
  if (host.open && !internals.active)
    internals.active =
      internals.tree.roots.find((n) => !n.disabled) ?? internals.tree.roots[0];
  if (changed.has('brandColor') && host.brandColor)
    Object.assign(internals.tokens, host.generateTheme(host.brandColor));
  if (changed.has('columnStyle'))
    for (const [k, v] of Object.entries(host.columnStyle ?? {}))
      internals.tokens[`--war-cascading-column-${k}`] = v;
  if (changed.has('stateStyles'))
    for (const [k, v] of Object.entries(host.stateStyles ?? {}))
      internals.tokens[`--war-cascading-option-${k}`] = v;
}

/** Executes updated for WarCascadingSelect. */
export function updated(host: CascadingSelectHost, changed: PropertyValues): void {
  const internals = getCascadingSelectInternals(host);
  internals.renders += 1;
  if (host.metricsMarks) performance.mark?.('war-cascading-render');
  if (
    changed.has('value') ||
    changed.has('required') ||
    changed.has('name') ||
    changed.has('validators') ||
    changed.has('multiple')
  )
    syncForm(host);
  if (host.open) featureModule<typeof Popup>(host, 'popup')?.place(host);
  const target = host.renderRoot.querySelector<HTMLElement>(
    '[data-active="true"]',
  );
  if (target && host.open && host.scrollToActive)
    target.scrollIntoView?.({
      block: 'nearest',
      behavior: host.motion === 'reduce' ? 'auto' : host.scrollBehavior,
    });
  if (host.focusModel === 'roving' && host.open && target && !host.showSearch)
    target.focus?.();
  if (internals.running === 0 && internals.loading.size === 0)
    for (const done of internals.idle.splice(0)) done();
  const style = host.style;
  for (const [name, value] of Object.entries(internals.tokens))
    style.setProperty(name, value);
}
