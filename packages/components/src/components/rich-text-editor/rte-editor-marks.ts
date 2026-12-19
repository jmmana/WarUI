import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import { activeMarks, isMarkActive } from './rte-commands.js';
import './rte-core.js';
import './rte-doc.js';
import './rte-serialize.js';
import { attrStr } from './rte-schema.js';
import './rte-state.js';
import { parseSize, richTextValueAttr } from './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorMarkStates, WarRichTextEditorMarkState, WarRichTextEditorMark, WarRichTextEditorRange } from './rte-public.js';
import '../../base/features.js';

import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import './rte-editor-commands.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { getSizeConfig, normalizeMarkValue } from './rte-editor-values.js';

/** Executes handleEditorToggleMark for WarRichTextEditor. */
export function handleEditorToggleMark(host: RichTextEditorHost, name: string, attrs?: Record<string, unknown>): boolean {
  return host.core.run('toggleMark', name, attrs);

}

/** Checks and normalizes the value attribute of a value mark; null when it is not acceptable. */
export function validateMarkAttrs(host: RichTextEditorHost, name: string, attrs: Record<string, unknown> | undefined,): Record<string, unknown> | undefined | null {
  const key = richTextValueAttr[name];
  if (!key) return attrs;
  if (name === 'fontSize') {
    const c = getSizeConfig(host);
    const n = parseSize(attrStr(attrs?.[key]), c.unit);
    if (n === null) {
      fireEditorEvent(host, 
        'markrejected',
        { mark: name, value: attrs?.[key], reason: 'invalid' },
        'onMarkRejected',
      );
      return null;
    }
    const size = Math.min(c.max, Math.max(c.min, n));
    return { ...attrs, [key]: `${size}${c.unit}` };
  }
  const raw = attrs?.[key];
  const value =
    typeof raw === 'string' ? normalizeMarkValue(host, name, raw) : null;
  if (value === null) {
    fireEditorEvent(host, 
      'markrejected',
      { mark: name, value: raw, reason: 'invalid' },
      'onMarkRejected',
    );
    return null;
  }
  return { ...attrs, [key]: value };

}

/** Adds a mark with attributes to the selection or to an explicit range. */
export function setMark(host: RichTextEditorHost, name: string, attrs?: Record<string, unknown>, range?: WarRichTextEditorRange,): boolean {
  const checked = validateMarkAttrs(host, name, attrs);
  if (checked === null) return false;
  return host.core.run('setMark', name, checked, range);

}

/** Removes a mark from the selection or from an explicit range. */
export function unsetMark(host: RichTextEditorHost, name: string, range?: WarRichTextEditorRange): boolean {
  return host.core.run('unsetMark', name, range);

}

/** The state of every mark of the schema: active, inactive or mixed, with attributes when enabled. */
export function getMarkState(host: RichTextEditorHost): WarRichTextEditorMarkStates {
  const state = host.core.state;
  const out: WarRichTextEditorMarkStates = {};
  for (const name of Object.keys(state.schema.marks)) {
    const s = isMarkActive(state, name);
    const entry: WarRichTextEditorMarkStates[string] = {
      state: s === 'all' ? 'active' : s === 'some' ? 'mixed' : 'inactive',
    };
    if (host.markStateAttributes && s === 'all') {
      const m = activeMarks(state).find((x) => x.type === name);
      if (m?.attrs) entry.attrs = m.attrs;
    }
    out[name] = entry;
  }
  return out;

}

/** Reports the mark state when it differs from the last report. */
export function checkMarkStateChange(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const report = (): void => {
    internals.markStateTimer = undefined;
    if (!internals.core) return;
    const states = host.getMarkState();
    const sig = JSON.stringify(states);
    if (sig === internals.markStateSig) return;
    internals.markStateSig = sig;
    fireEditorEvent(host, 'markstatechange', { marks: states }, 'onMarkStateChange', [
      states,
    ]);
  };
  if (host.markStateDebounce > 0) {
    clearTimeout(internals.markStateTimer);
    internals.markStateTimer = setTimeout(report, host.markStateDebounce);
  } else report();

}

/** Executes handleEditorIsMarkActive for WarRichTextEditor. */
export function handleEditorIsMarkActive(host: RichTextEditorHost, name: string): WarRichTextEditorMarkState {
  return isMarkActive(host.core.state, name);

}

/** The marks pending for the next typed text, or null when the caret's own marks apply. */
export function getStoredMarks(host: RichTextEditorHost): WarRichTextEditorMark[] | null {
  return host.core.state.storedMarks;

}

/** Sets the marks for the next typed text; null clears them. */
export function setStoredMarks(host: RichTextEditorHost, marks: WarRichTextEditorMark[] | null): boolean {
  return host.core.dispatch(host.core.state.tr.setStoredMarks(marks), 'api');

}

/** Executes getStoredMarksProp for WarRichTextEditor. */
export function getStoredMarksProp(host: RichTextEditorHost): WarRichTextEditorMark[] | null {
  return host.core.state.storedMarks;

}

/** Executes getActiveMarkList for WarRichTextEditor. */
export function getActiveMarkList(host: RichTextEditorHost): WarRichTextEditorMark[] {
  return activeMarks(host.core.state);

}
