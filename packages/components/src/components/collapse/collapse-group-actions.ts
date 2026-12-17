import { type PropertyValues } from 'lit';
import { fold } from './collapse-group-types.js';
import type { WarCollapseGroup } from './war-collapse-group.js';

/** Runs matchesText for WarCollapseGroup. */
export function matchesTextGroup(host: WarCollapseGroup, text: string): boolean {
    const matcher = host.matcher;
    return typeof matcher === 'function'
      ? matcher(text, host['query'])
      : fold(text).includes(fold(host['query']));
  }

/** Runs restoreSearch for WarCollapseGroup. */
export function restoreSearchGroup(host: WarCollapseGroup): void {
    for (const [element, hidden] of host['hiddenBeforeSearch'])
      element.hidden = hidden;
    host['hiddenBeforeSearch'].clear();
  }

/** Runs willUpdate for WarCollapseGroup. */
export function willUpdateGroup(host: WarCollapseGroup, changed: PropertyValues): void {
    if (host.mode !== 'multiple' && host.mode !== 'single')
      host.mode = 'single';
    if (!['bordered', 'separated', 'flush', 'card'].includes(host.variant))
      host.variant = 'separated';
    if (changed.has('steps')) host['stepLimit'] = 0;
  }

/** Open all eligible panels up to the mode and configured limit. */
export function expandAllGroup(host: WarCollapseGroup): void {
    host['apply'](
      host['panels'].map(({ key }) => key),
      'bulk',
    );
  }

/** Close open panels when allowed, keeping the required selection. */
export function collapseAllGroup(host: WarCollapseGroup): void {
    host['apply'](
      host['single'] && (!host.collapsible || host.steps) ? host['committed'] : [],
      'bulk',
    );
  }

/** Lock later steps again and return to the first eligible panel. */
export function resetStepsGroup(host: WarCollapseGroup): void {
    host['stepLimit'] = 0;
    if (host.steps) host['apply']([], 'steps');
  }
